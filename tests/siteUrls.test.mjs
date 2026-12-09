import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeStructuredDataUrls, siteUrl, withTrailingSlash } from '../src/lib/siteUrls.js';

test('page URLs preserve queries and fragments while using one trailing slash', () => {
    assert.equal(withTrailingSlash('/characters/bentham'), '/characters/bentham/');
    assert.equal(withTrailingSlash('/characters/bentham/'), '/characters/bentham/');
    assert.equal(withTrailingSlash('/characters/page/2?q=Mr.+2#character-list'), '/characters/page/2/?q=Mr.+2#character-list');
    assert.equal(withTrailingSlash('/logia?page=2'), '/logia/?page=2');
    assert.equal(withTrailingSlash('/?ability=healing#fruit-filters'), '/?ability=healing#fruit-filters');
    assert.equal(siteUrl('/quizzes/random-fruit-lore'), 'https://onepiecedevilfruits.com/quizzes/random-fruit-lore/');
    assert.equal(siteUrl('/'), 'https://onepiecedevilfruits.com/');
    assert.equal(withTrailingSlash('https://onepiecedevilfruits.com?ability=cutting'), 'https://onepiecedevilfruits.com/?ability=cutting');
});

test('file URLs, other sites, mail links and fragment links are preserved', () => {
    for (const url of [
        '/sitemap.xml', '/robots.txt', '/data/fruits_v16.json', '/images/fruits/example.webp',
        'https://onepiecedevilfruits.com/images/example.webp?version=2',
        'https://cd-opf.pages.dev/fruits/example.webp', 'https://ko-fi.com/onepiecedevilfruits',
        '//example.com/path', 'mailto:info@onepiecedevilfruits.com', '#fruit-facts',
    ]) assert.equal(withTrailingSlash(url), url);
    assert.equal(withTrailingSlash(undefined), undefined);
});

test('structured data normalizes page addresses without changing images, labels or the input', () => {
    const source = {
        '@context': 'https://schema.org',
        '@graph': [
            { '@type': 'WebSite', '@id': 'https://onepiecedevilfruits.com/#website', url: 'https://onepiecedevilfruits.com/' },
            { '@type': 'WebPage', url: 'https://onepiecedevilfruits.com/characters/bentham', image: '/images/characters/bentham.webp' },
            { '@type': 'BreadcrumbList', itemListElement: [{ item: 'https://onepiecedevilfruits.com/characters', name: 'Characters' }] },
        ],
    };
    const normalized = normalizeStructuredDataUrls(source);
    assert.equal(normalized['@graph'][1].url, 'https://onepiecedevilfruits.com/characters/bentham/');
    assert.equal(normalized['@graph'][2].itemListElement[0].item, 'https://onepiecedevilfruits.com/characters/');
    assert.equal(normalized['@graph'][0]['@id'], source['@graph'][0]['@id']);
    assert.equal(normalized['@graph'][1].image, source['@graph'][1].image);
    assert.equal(normalized['@graph'][2].itemListElement[0].name, 'Characters');
    assert.equal(source['@graph'][1].url, 'https://onepiecedevilfruits.com/characters/bentham');
});
