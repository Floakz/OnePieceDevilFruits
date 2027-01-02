import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { AGE_GUESSER_GOAL, AGE_PERIODS, correctAgeSide, createAgeQuestions, getAgeGuesserCatalog } from '../src/lib/ageGuesser.js';

const profiles = JSON.parse(readFileSync(new URL('../src/data/characterProfiles.json', import.meta.url), 'utf8'));
const ages = JSON.parse(readFileSync(new URL('../src/data/ageGuesserAges.json', import.meta.url), 'utf8'));
const catalog = getAgeGuesserCatalog(profiles, ages);
function seeded(seed) {
    return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
}

test('the game uses existing characters with explicit ages for each available period', () => {
    assert.equal(catalog.length, 43);
    assert.equal(new Set(catalog.map(character => character.slug)).size, catalog.length);
    assert.deepEqual(catalog.find(character => character.slug === 'monkey-d-luffy').ages, { before: 17, after: 19 });
    assert.deepEqual(catalog.find(character => character.slug === 'brook').ages, { before: 88, after: 90 });
    assert.ok(!catalog.some(character => character.slug === 'captain-john'));
    for (const [slug, periods] of Object.entries(ages)) {
        assert.ok(profiles.some(profile => profile.slug === slug), slug);
        assert.ok(Object.values(periods).every(age => Number.isSafeInteger(age) && age > 0), slug);
    }
    assert.deepEqual(getAgeGuesserCatalog([{ slug: 'test', name: 'Test' }, { slug: 'test', name: 'Duplicate' }, { slug: 'unknown', name: 'Unknown' }],
        { test: { before: 20, after: null }, unknown: { before: 'unknown', after: 0 } }), [{ slug: 'test', name: 'Test', portrait: undefined, ages: { before: 20 } }]);
});

test('full decks mix periods independently, randomize prompts, and never repeat characters or pair equal ages', () => {
    const original = JSON.stringify(catalog);
    let mixed = false;
    const prompts = new Set();
    for (let seed = 1; seed <= 100; seed++) {
        const questions = createAgeQuestions(catalog, { random: seeded(seed) });
        assert.equal(questions.length, AGE_GUESSER_GOAL);
        const slugs = new Set();
        for (const question of questions) {
            prompts.add(question.prompt);
            if (question.left.period !== question.right.period) mixed = true;
            assert.notEqual(question.left.age, question.right.age);
            for (const card of [question.left, question.right]) {
                assert.ok(!slugs.has(card.slug), card.slug);
                slugs.add(card.slug);
                assert.ok(Object.hasOwn(AGE_PERIODS, card.period));
                assert.equal(card.age, ages[card.slug][card.period]);
            }
        }
        assert.equal(slugs.size, AGE_GUESSER_GOAL * 2);
    }
    assert.ok(mixed);
    assert.deepEqual([...prompts].sort(), ['older', 'younger']);
    assert.equal(JSON.stringify(catalog), original);
});

test('pairing preserves enough unequal ages for later questions and refuses incomplete decks', () => {
    const crowded = [10, 10, 10, 10, 11, 12].map((age, index) => ({ slug: `test-${index}`, name: `Test ${index}`, ages: { before: age } }));
    const deck = createAgeQuestions(crowded, { limit: 2, random: () => 0.99 });
    assert.equal(deck.length, 2);
    assert.ok(deck.every(question => question.left.age !== question.right.age));
    assert.deepEqual(createAgeQuestions(crowded, { limit: 3 }), []);
    assert.deepEqual(createAgeQuestions(catalog.slice(0, AGE_GUESSER_GOAL * 2 - 1)), []);
    assert.deepEqual(createAgeQuestions([], { limit: 0 }), []);
});

test('older and younger compare the labeled ages even across the timeskip', () => {
    const question = { left: { age: 17, period: 'before' }, right: { age: 19, period: 'after' }, prompt: 'older' };
    assert.equal(correctAgeSide(question), 'right');
    assert.equal(correctAgeSide({ ...question, prompt: 'younger' }), 'left');
    assert.equal(correctAgeSide({ ...question, right: { age: 17 } }), null);
    assert.equal(correctAgeSide({ ...question, prompt: 'taller' }), null);
    assert.equal(correctAgeSide(null), null);
});
