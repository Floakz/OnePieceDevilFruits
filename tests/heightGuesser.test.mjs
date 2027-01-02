import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { HEIGHT_ATLASES, HEIGHT_GUESSER_ROUNDS, HEIGHT_INITIAL_GUESS, HEIGHT_MAX_GUESS, HEIGHT_MAX_SCORE, HEIGHT_MIN_GUESS, HEIGHT_OBJECTS, HEIGHT_REFERENCE_OBJECTS, HEIGHT_RANKS, HEIGHT_SCORE_TIERS, createHeightQuestions, getHeightRank, getHeightScoreTier, heightDisplayLabel, heightErrorPercent, scoreHeightGuess, validHeightGuess } from '../src/lib/heightGuesser.js';

const characters = JSON.parse(readFileSync(new URL('../src/data/heightGuesserCharacters.json', import.meta.url)));
const profiles = JSON.parse(readFileSync(new URL('../src/data/characterProfiles.json', import.meta.url)));
const seedRandom = seed => () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32);

test('seven distinct characters get independent reference objects without mutating the catalog', () => {
    const snapshot = structuredClone(characters);
    const seen = new Set();
    for (let seed = 0; seed < 100; seed++) {
        const questions = createHeightQuestions(characters, { random: seedRandom(seed) });
        assert.equal(questions.length, HEIGHT_GUESSER_ROUNDS);
        assert.equal(new Set(questions.map(question => question.slug)).size, 7);
        assert.equal(new Set(questions.map(question => question.objectId)).size, 7);
        questions.forEach(question => {
            seen.add(question.slug);
            assert.ok(HEIGHT_OBJECTS.some(object => object.id === question.objectId));
            assert.equal(question.height, characters.find(character => character.slug === question.slug).height);
        });
    }
    assert.equal(seen.size, characters.length);
    assert.deepEqual(characters, snapshot);
    assert.deepEqual(createHeightQuestions(characters.slice(0, 6)), []);
    assert.deepEqual(createHeightQuestions(Array(7).fill(characters[0])), []);
    assert.equal(createHeightQuestions([...characters, { ...characters[0], height: -1 }]).length, 7);
    assert.equal(createHeightQuestions(characters, { random: () => 1 }).length, 7);
});

test('twenty smaller reference objects remain reachable while oversized legacy objects stay out of new games', () => {
    assert.equal(HEIGHT_INITIAL_GUESS, 150);
    assert.equal(HEIGHT_REFERENCE_OBJECTS.length, 20);
    assert.equal(new Set(HEIGHT_REFERENCE_OBJECTS.map(object => object.id)).size, 20);
    const seenObjects = new Set();
    for (let seed = 0; seed < 100; seed++) {
        createHeightQuestions(characters, { random: seedRandom(seed) }).forEach(question => seenObjects.add(question.objectId));
    }
    assert.equal(seenObjects.size, HEIGHT_REFERENCE_OBJECTS.length);
    assert.ok(HEIGHT_REFERENCE_OBJECTS.every(object => object.height > 0 && object.height <= 300 && object.aspect > 0));
    assert.ok(HEIGHT_OBJECTS.filter(object => object.retired).every(object => !seenObjects.has(object.id)));
});

test('new decks avoid the previous game when possible and still work with a small catalog', () => {
    const previous = createHeightQuestions(characters, { random: seedRandom(1) });
    const avoidSlugs = previous.map(question => question.slug);
    const next = createHeightQuestions(characters, { random: seedRandom(1), avoidSlugs });
    assert.equal(next.length, HEIGHT_GUESSER_ROUNDS);
    assert.ok(next.every(question => !avoidSlugs.includes(question.slug)));
    const smallCatalog = characters.slice(0, HEIGHT_GUESSER_ROUNDS);
    const fallback = createHeightQuestions(smallCatalog, { avoidSlugs: smallCatalog.map(character => character.slug) });
    assert.equal(fallback.length, HEIGHT_GUESSER_ROUNDS);
    assert.equal(new Set(fallback.map(question => question.slug)).size, HEIGHT_GUESSER_ROUNDS);
});

test('rank thresholds advance at the exact boundary, ending with a perfect-score rank', () => {
    assert.equal(getHeightRank(0).name, 'Daydreaming Deckhand');
    assert.equal(getHeightRank(5600).name, 'Professional Spotter');
    assert.equal(getHeightRank(HEIGHT_MAX_SCORE - 1).name, 'Observation Master');
    assert.equal(getHeightRank(HEIGHT_MAX_SCORE).name, 'Legendary Spotter');
    for (let index = 1; index < HEIGHT_RANKS.length; index++) {
        const rank = HEIGHT_RANKS[index];
        assert.equal(getHeightRank(rank.minScore - 1), HEIGHT_RANKS[index - 1]);
        assert.equal(getHeightRank(rank.minScore), rank);
    }
    for (const invalid of [-1, NaN, undefined, '7000']) assert.equal(getHeightRank(invalid), HEIGHT_RANKS[0]);
    assert.equal(getHeightRank(99999), HEIGHT_RANKS.at(-1));
});

test('era labels are hidden for both new characters and old saves while relevant forms remain', () => {
    for (const label of ['Before timeskip', 'After timeskip', 'before TIMESKIP', '', undefined, null]) assert.equal(heightDisplayLabel(label), '');
    assert.equal(heightDisplayLabel('Hybrid form'), 'Hybrid form');
    assert.equal(heightDisplayLabel('Human form'), '');
    assert.equal(heightDisplayLabel('Base form'), '');
    assert.equal(characters.find(character => character.slug === 'monkey-d-luffy').height, 172);
});

test('percentage scoring rewards closeness consistently for short and tall characters', () => {
    assert.equal(scoreHeightGuess(100, 100), 1000);
    assert.equal(scoreHeightGuess(90, 100), 900);
    assert.equal(scoreHeightGuess(110, 100), 900);
    assert.equal(scoreHeightGuess(450, 500), 900);
    assert.equal(scoreHeightGuess(200, 100), 0);
    assert.equal(scoreHeightGuess(900, 90), 0);
    assert.equal(heightErrorPercent(220, 200), 10);
    for (const invalid of [NaN, Infinity, '200', 1, 200.5, 901, null]) {
        assert.equal(scoreHeightGuess(invalid, 200), null);
        assert.equal(scoreHeightGuess(200, invalid), null);
    }
    for (const actual of [90, 172, 344, 692]) {
        let previous = 1001;
        for (let guess = actual; guess <= HEIGHT_MAX_GUESS; guess++) {
            const score = scoreHeightGuess(guess, actual);
            assert.ok(score <= previous && score >= 0);
            previous = score;
        }
    }
});

test('four score tiers include both endpoints and gold begins within fifty points of perfect', () => {
    assert.equal(HEIGHT_SCORE_TIERS.length, 4);
    for (const tier of HEIGHT_SCORE_TIERS) {
        assert.equal(getHeightScoreTier(tier.minPoints), tier);
        assert.equal(getHeightScoreTier(tier.maxPoints), tier);
    }
    assert.equal(getHeightScoreTier(scoreHeightGuess(190, 200)).id, 'gold');
    assert.equal(getHeightScoreTier(scoreHeightGuess(189, 200)).id, 'silver');
    assert.equal(getHeightScoreTier(scoreHeightGuess(50, 200)).id, 'red');
    for (const invalid of [-1, NaN, Infinity, undefined, '1000']) assert.equal(getHeightScoreTier(invalid).id, 'red');
    assert.equal(getHeightScoreTier(1001).id, 'gold');
});

test('new guesses cover the entire current catalog with a narrower range', () => {
    assert.equal(HEIGHT_MIN_GUESS, 50);
    assert.equal(HEIGHT_MAX_GUESS, 700);
    assert.equal(Math.max(...characters.map(character => character.height)), 692);
    assert.ok(characters.every(character => validHeightGuess(character.height)));
    for (const guess of [50, 150, 700]) assert.equal(validHeightGuess(guess), true);
    for (const guess of [20, 49, 701, 900]) assert.equal(validHeightGuess(guess), false);
    const outsideRange = characters.slice(0, 7).map(character => ({ ...character, height: 900 }));
    assert.deepEqual(createHeightQuestions(outsideRange), []);
});

test('every profile with a confirmed height is playable and matches the existing research', () => {
    const confirmed = profiles.filter(profile => /^\d+\s*cm\b/i.test(profile.height || ''));
    assert.equal(characters.length, 45);
    assert.deepEqual(characters.map(character => character.slug).sort(), confirmed.map(profile => profile.slug).sort());
    assert.equal(new Set(characters.map(character => character.slug)).size, characters.length);
    for (const character of characters) {
        const profile = profiles.find(profile => profile.slug === character.slug);
        assert.equal(character.height, Number(profile.height.match(/^(\d+)\s*cm/)[1]), character.slug);
        assert.ok(character.height >= HEIGHT_MIN_GUESS && character.height <= HEIGHT_MAX_GUESS);
    }
    for (const slug of ['lassoo', 'apis', 'eric', 'pierre', 'funkfreed', 'shu', 'very-good', 'sharinguru', 'captain-john']) {
        assert.ok(!characters.some(character => character.slug === slug), slug);
    }
    assert.ok(HEIGHT_INITIAL_GUESS >= HEIGHT_MIN_GUESS && HEIGHT_INITIAL_GUESS <= HEIGHT_MAX_GUESS);
});

test('every character has its own complete silhouette crop inside an existing atlas', () => {
    for (const atlas of Object.values(HEIGHT_ATLASES)) {
        const png = readFileSync(new URL(`../public${atlas.path}`, import.meta.url));
        assert.equal(png.readUInt32BE(16), atlas.width);
        assert.equal(png.readUInt32BE(20), atlas.height);
    }
    for (const character of characters) {
        const atlas = HEIGHT_ATLASES[character.atlas || 'base'];
        assert.ok(atlas, character.slug);
        const [x, y, width, height] = character.crop;
        assert.ok(character.crop.every(Number.isSafeInteger));
        assert.ok(x >= 0 && y >= 0 && width > 0 && height > 0);
        assert.ok(x + width <= atlas.width && y + height <= atlas.height, character.slug);
        for (const other of characters.filter(other => other !== character && (other.atlas || 'base') === (character.atlas || 'base'))) {
            const [otherX, otherY, otherWidth, otherHeight] = other.crop;
            assert.ok(x + width <= otherX || otherX + otherWidth <= x || y + height <= otherY || otherY + otherHeight <= y,
                `${character.slug} must not include ${other.slug}`);
        }
    }
});
