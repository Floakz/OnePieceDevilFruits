import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import communityFruits, { COMMUNITY_PATH, COMMUNITY_SUBMISSION_EMAIL, COMMUNITY_SUBMISSION_FIELDS, communityFruitPath, findCommunityFruit, getCommunityFruitSeo, validateCommunityFruits } from '../src/lib/communityFruitCatalog.js';
import { slugify } from '../src/lib/slugify.js';

const archive = JSON.parse(readFileSync(new URL('../src/data/communityFruitSubmissions.json', import.meta.url), 'utf8'));

test('the curated selection keeps seven distinct creators and preserves their original credits', () => {
    assert.equal(communityFruits.length, 7);
    assert.deepEqual(validateCommunityFruits(communityFruits), []);
    assert.equal(new Set(communityFruits.map(fruit => fruit.submittedBy.toLowerCase())).size, communityFruits.length);
    assert.ok(archive.length > communityFruits.length);
    for (const fruit of communityFruits) {
        const original = archive.find(entry => slugify(entry.name) === fruit.slug && entry.submitedBy === fruit.submittedBy);
        assert.ok(original, `${fruit.name}: original concept and creator must be preserved`);
        assert.equal(original.type, fruit.type);
    }
});

test('new concepts cannot publish with missing identity, content, limits, or scores', () => {
    for (const field of ['slug', 'name', 'type', 'submittedBy', 'about', 'overview', 'abilities', 'strengths', 'weaknesses', 'limits', 'ratings', 'power', 'ratingNotes']) {
        const fruit = structuredClone(communityFruits[0]);
        delete fruit[field];
        assert.ok(validateCommunityFruits([fruit]).length, field);
    }
    for (const field of ['range', 'duration', 'cost', 'counterplay']) {
        const fruit = structuredClone(communityFruits[0]);
        delete fruit.limits[field];
        assert.ok(validateCommunityFruits([fruit]).some(error => error.includes(`limits.${field}`)));
    }
    const incomplete = structuredClone(communityFruits[0]);
    incomplete.abilities[0] = ' ';
    incomplete.strengths = ['Only one'];
    incomplete.ratings.attack = 101;
    assert.ok(validateCommunityFruits([incomplete]).length >= 3);
    assert.ok(validateCommunityFruits([]).length);
    assert.ok(validateCommunityFruits([null]).length);
});

test('duplicates cannot displace creator variety or create ambiguous URLs', () => {
    const duplicate = structuredClone(communityFruits[0]);
    const errors = validateCommunityFruits([communityFruits[0], duplicate]);
    assert.ok(errors.some(error => error.includes('duplicate slug')));
    assert.ok(errors.some(error => error.includes('duplicate fruit name')));
    assert.ok(errors.some(error => error.includes('one selected concept per creator')));
});

test('community routes and metadata remain distinct from franchise fruit pages', () => {
    for (const fruit of communityFruits) {
        const path = communityFruitPath(fruit);
        const seo = getCommunityFruitSeo(fruit);
        assert.equal(path, `${COMMUNITY_PATH}${fruit.slug}/`);
        assert.equal(findCommunityFruit(fruit.slug), fruit);
        assert.equal(seo.canonical, `https://onepiecedevilfruits.com${path}`);
        assert.match(seo.title, /Fan-Made/);
        assert.ok(seo.description.includes(fruit.submittedBy));
        assert.equal(seo.jsonLd['@graph'][1].about.creator.name, fruit.submittedBy);
    }
    assert.equal(findCommunityFruit('missing-fruit'), undefined);
    assert.equal(findCommunityFruit('toString'), undefined);
});

test('the email draft requests every required part of the creator’s concept', () => {
    const draft = new URL(COMMUNITY_SUBMISSION_EMAIL);
    assert.equal(draft.pathname, 'info@onepiecedevilfruits.com');
    for (const [label] of COMMUNITY_SUBMISSION_FIELDS) assert.ok(draft.searchParams.get('body').includes(label));
    assert.ok(COMMUNITY_SUBMISSION_FIELDS.some(([label]) => label.includes('overview')));
    assert.ok(COMMUNITY_SUBMISSION_FIELDS.some(([label]) => label === 'Limits'));
    assert.doesNotMatch(draft.searchParams.get('body'), /techniques/i);
});

test('supplied illustrations have credit and a real local asset', () => {
    for (const fruit of communityFruits) {
        if (!fruit.image) continue;
        assert.ok(fruit.imageCredit);
        assert.ok(existsSync(new URL(`../public${fruit.image}`, import.meta.url)), fruit.image);
        assert.equal(getCommunityFruitSeo(fruit).image, `https://onepiecedevilfruits.com${fruit.image}`);
    }
    const uncredited = { ...communityFruits[0], imageCredit: '' };
    assert.ok(validateCommunityFruits([uncredited]).some(error => error.includes('imageCredit')));
});
