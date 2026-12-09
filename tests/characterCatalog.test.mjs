import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { CHARACTER_GROUPS, filterCharacters, getCharacterFruits, getCharacterStory } from '../src/lib/characterCatalog.js';
import { FRUIT_ARC_ORDER } from '../src/lib/fruitArcs.js';

const fruits = JSON.parse(readFileSync(new URL('../public/data/fruits_v16.json', import.meta.url), 'utf8'));
const characterProfiles = JSON.parse(readFileSync(new URL('../src/data/characterProfiles.json', import.meta.url), 'utf8'));

test('the roster covers existing fruit users introduced through Thriller Bark, including anime-only debuts', () => {
    const cutoff = FRUIT_ARC_ORDER.indexOf('Thriller Bark');
    const eligible = fruits.filter(fruit => FRUIT_ARC_ORDER.indexOf(fruit.debutArc) >= 0 && FRUIT_ARC_ORDER.indexOf(fruit.debutArc) <= cutoff);
    assert.equal(new Set(characterProfiles.map(profile => profile.slug)).size, characterProfiles.length);
    assert.deepEqual(characterProfiles.filter(profile => profile.canon === false).map(profile => profile.slug).sort(), ['apis', 'eric']);
    const covered = new Set(characterProfiles.flatMap(profile => getCharacterFruits(profile).map(fruit => fruit.fruitId)));
    for (const fruit of eligible) assert.ok(covered.has(fruit.id), fruit.name);
    for (const profile of characterProfiles) {
        const debut = FRUIT_ARC_ORDER.indexOf(profile.debutArc);
        const fruit = fruits.find(fruit => fruit.id === profile.fruitId);
        assert.ok(debut >= 0 && debut <= cutoff);
        assert.ok(CHARACTER_GROUPS.includes(profile.group), profile.group);
        if (profile.canon !== false) assert.ok(Number(profile.firstAppearance.match(/^Chapter (\d+)/)?.[1]) <= 489, profile.slug);
        assert.equal(profile.fruitName, fruit.name);
        assert.equal(profile.canon === false, fruit.isCanon === false);
        assert.ok(existsSync(new URL(`../public${profile.portrait}`, import.meta.url)), profile.portrait);
        for (const linked of getCharacterFruits(profile)) {
            const record = fruits.find(fruit => fruit.id === linked.fruitId);
            assert.ok(record, linked.fruitId);
            assert.equal(linked.fruitName, record.name);
        }
    }
});

test('names, aliases, fruit names and groups can be searched together', () => {
    assert.deepEqual(filterCharacters(characterProfiles, 'MR. 2', 'Baroque Works').map(profile => profile.slug), ['bentham']);
    assert.deepEqual(filterCharacters(characterProfiles, 'gomu gomu').map(profile => profile.slug), ['monkey-d-luffy']);
    assert.deepEqual(filterCharacters(characterProfiles, 'モンキー').map(profile => profile.slug), ['monkey-d-luffy']);
    assert.deepEqual(filterCharacters(characterProfiles, 'Sumoka').map(profile => profile.slug), ['smoker']);
    assert.deepEqual(filterCharacters(characterProfiles, 'fire fist', 'Marines'), []);
    assert.deepEqual(filterCharacters(characterProfiles, 'not-a-character'), []);
    assert.equal(filterCharacters(characterProfiles, '   ').length, characterProfiles.length);
    assert.equal(filterCharacters(characterProfiles, 'warship', 'Non-canon').length, 2);
    assert.equal(filterCharacters(characterProfiles, '', 'Marines').length, 9);
    assert.deepEqual(filterCharacters(characterProfiles, 'gura gura').map(profile => profile.slug), ['marshall-d-teach', 'edward-newgate']);
    assert.deepEqual(filterCharacters(characterProfiles, 'ブルック', 'Straw Hats').map(profile => profile.slug), ['brook']);
});

test('profiles have researched biographies, original names, and readable story sections', () => {
    for (const profile of characterProfiles) {
        const sections = [...profile.background, ...profile.personality, ...profile.combat, ...profile.story];
        const copy = [profile.about, ...sections, ...profile.details, ...profile.relationships.map(relationship => relationship.text)].join(' ');
        assert.ok(copy.split(/\s+/).length >= 140, `${profile.name} needs more detail`);
        assert.ok(copy.split(/\s+/).length <= 700, `${profile.name} is too long`);
        assert.ok(profile.details.length >= 2);
        assert.match(profile.japaneseName, /[\u3040-\u30ff\u4e00-\u9fff]/u);
        assert.ok(profile.romanizedName.length > 0);
        assert.match(profile.firstAppearance, profile.canon === false ? /^Episode / : /^Chapter /);
        assert.ok(Array.isArray(profile.background) && profile.background.every(text => text.trim()));
        for (const field of ['personality', 'combat']) {
            assert.ok(profile[field].length && profile[field].every(text => text.trim()), `${profile.slug}: ${field}`);
        }
        assert.ok(profile.story.length >= 2);
        assert.ok(profile.relationships.length >= 2);
        assert.match(profile.source, /^https:\/\/onepiece\.fandom\.com\/wiki\//);
    }
    const ace = characterProfiles.find(profile => profile.slug === 'portgas-d-ace');
    assert.match(ace.portrait, /Ace/);
    assert.equal(ace.fruitName, 'Flame-Flame Fruit');
    assert.equal(characterProfiles.find(profile => profile.slug === 'monkey-d-luffy').fruitType, 'Paramecia');
});

test('character stories include early events and later arcs in reading order', () => {
    for (const profile of characterProfiles) {
        const story = getCharacterStory(profile);
        const opening = profile.background.length ? 1 : 0;
        if (opening) {
            assert.equal(story.sections[0].title, 'Origins');
            assert.equal(story.sections[0].paragraphs, profile.background);
        }
        assert.equal(story.sections[opening].paragraphs, profile.story);
        assert.deepEqual(story.sections.slice(opening + 1), profile.laterStory || []);
        if (profile.canon === false) {
            assert.equal(story.sections[opening].title, 'Warship Island');
            assert.equal(story.sections.length, opening + 1);
        } else {
            assert.equal(story.sections[opening].title, profile.storyTitle || 'Through Arabasta');
        }
        for (const section of story.sections) {
            assert.ok(section.title.trim());
            assert.ok(section.paragraphs.length && section.paragraphs.every(text => text.trim()));
        }
        const paragraphs = story.sections.flatMap(section => section.paragraphs);
        assert.equal(new Set(paragraphs).size, paragraphs.length, `${profile.slug}: repeated story paragraph`);
    }
    const luffy = characterProfiles.find(profile => profile.slug === 'monkey-d-luffy');
    assert.match(getCharacterStory(luffy).sections.at(-1).title, /Elbaph/);
    assert.equal(getCharacterStory(characterProfiles.find(profile => profile.slug === 'brook')).sections[1].title, 'The Rumbar Pirates and Thriller Bark');
    assert.equal(getCharacterStory(characterProfiles.find(profile => profile.slug === 'sharinguru')).sections.length, 1);
});

test('childhood and earlier flashbacks belong before the character’s main voyage', () => {
    const robin = characterProfiles.find(profile => profile.slug === 'nico-robin');
    assert.match(getCharacterStory(robin).sections[0].paragraphs.join(' '), /Ohara|Clover/);
    assert.equal(robin.laterStory.find(section => section.title === 'Water 7 and Enies Lobby').paragraphs.some(text => text.includes('passes the archaeology exam')), false);
    const ace = characterProfiles.find(profile => profile.slug === 'portgas-d-ace');
    assert.match(getCharacterStory(ace).sections[0].paragraphs.join(' '), /Dadan/);
    const john = characterProfiles.find(profile => profile.slug === 'captain-john');
    assert.match(getCharacterStory(john).sections[0].paragraphs.join(' '), /God Valley/);
    assert.equal(john.laterStory[0].title, 'The treasure map and Buggy');
});

test('character debuts determine eligibility even when their powers appear much later', () => {
    for (const slug of ['donquixote-doflamingo', 'sengoku', 'tsuru', 'marco', 'van-augur', 'jesus-burgess', 'doc-q', 'sakazuki', 'captain-john']) {
        assert.ok(characterProfiles.some(profile => profile.slug === slug), slug);
    }
    for (const name of ['Shiryu', 'Sabo', 'Blamenco', 'Eustass Kid']) {
        assert.equal(characterProfiles.some(profile => profile.name === name), false, name);
    }
    assert.match(characterProfiles.find(profile => profile.slug === 'brook').laterStory.at(-1).title, /Elbaph/);
});
