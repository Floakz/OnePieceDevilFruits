// Run after npm run build: verify what crawlers receive, not just URL helpers.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import communityFruits, { COMMUNITY_EDITORIAL_NOTE, communityFruitPath } from '../src/lib/communityFruitCatalog.js';
import { POLL_RESULTS_PATH } from '../src/lib/pollConfig.js';
import { AGE_GUESSER_PAGE } from '../src/lib/ageGuesser.js';
import { HEIGHT_GUESSER_PAGE } from '../src/lib/heightGuesser.js';

const origin = 'https://onepiecedevilfruits.com';
const sitemap = readFileSync(new URL('../dist/sitemap.xml', import.meta.url), 'utf8');
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);

function htmlFor(url) {
    const { pathname } = new URL(url);
    return readFileSync(new URL(`../dist${pathname}index.html`, import.meta.url), 'utf8');
}

function assertPageUrl(value) {
    if (typeof value !== 'string' || (!value.startsWith('/') && !value.startsWith(`${origin}/`)) || value.startsWith('//')) return;
    const url = new URL(value.replaceAll('&amp;', '&'), origin);
    if (/\/[^/]+\.[^/]+$/.test(url.pathname)) return;
    assert.ok(url.pathname.endsWith('/'), `Page URL must end in a slash: ${value}`);
}

test('every sitemap page has a generated file and matching canonical, social and structured data URLs', () => {
    assert.ok(urls.length > 200);
    assert.equal(new Set(urls).size, urls.length);
    for (const url of urls) {
        assertPageUrl(url);
        const html = htmlFor(url);
        const canonicals = [...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)];
        assert.equal(canonicals.length, 1, url);
        assert.equal(canonicals[0][1], url, url);
        assert.equal(html.match(/<meta property="og:url" content="([^"]+)"/)?.[1], url, url);
        const structuredData = html.match(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/s);
        function check(value) {
            if (typeof value === 'string') assertPageUrl(value);
            else if (Array.isArray(value)) value.forEach(check);
            else if (value && typeof value === 'object') Object.values(value).forEach(check);
        }
        if (structuredData) {
            assert.equal(html.match(/data-page-url="([^"]+)"/)?.[1], url, url);
            const json = JSON.parse(structuredData[1]);
            const page = [json, ...(json['@graph'] || [])].find(item => ['WebPage', 'CollectionPage', 'WebApplication'].includes(item['@type']));
            assert.equal(page?.url, url, url);
            check(json);
        }
        for (const match of html.matchAll(/\bhref="([^"]+)"/g)) assertPageUrl(match[1]);
    }
});

test('all reported character pages point to their own slash URL', () => {
    for (const slug of ['bentham', 'crocodile', 'dalton', 'hina', 'lassoo', 'galdino', 'tony-tony-chopper', 'wapol']) {
        const url = `${origin}/characters/${slug}/`;
        assert.ok(urls.includes(url), url);
        assert.ok(htmlFor(url).includes(`<link rel="canonical" href="${url}">`), url);
    }
});

test('Age Guesser has a direct-visit page, sitemap entry and shared navigation link', () => {
    assert.ok(urls.includes(AGE_GUESSER_PAGE.url));
    const html = htmlFor(AGE_GUESSER_PAGE.url);
    assert.ok(html.includes(`<title>${AGE_GUESSER_PAGE.title}</title>`));
    assert.ok(html.includes(AGE_GUESSER_PAGE.description));
    assert.ok(html.includes('<h1>Age Guesser</h1>'));
    assert.ok(htmlFor(`${origin}/`).includes('<a href="/age-guesser/">Age Guesser</a>'));
});

test('Height Guesser has a direct-visit page, sitemap entry and shared navigation link', () => {
    assert.ok(urls.includes(HEIGHT_GUESSER_PAGE.url));
    const html = htmlFor(HEIGHT_GUESSER_PAGE.url);
    assert.ok(html.includes(`<title>${HEIGHT_GUESSER_PAGE.title}</title>`));
    assert.ok(html.includes(HEIGHT_GUESSER_PAGE.description));
    assert.ok(html.includes('<h1>Height Guesser</h1>'));
    assert.ok(htmlFor(`${origin}/`).includes('<a href="/height-guesser/">Height Guesser</a>'));
});

test('every curated community concept has a complete direct-visit page and catalog link', () => {
    const catalog = htmlFor(`${origin}/community/`);
    assert.ok(catalog.includes('Submit a Devil Fruit'));
    for (const fruit of communityFruits) {
        const path = communityFruitPath(fruit);
        const url = `${origin}${path}`;
        assert.ok(urls.includes(url), url);
        assert.ok(catalog.includes(`href="${path}"`), path);
        const html = htmlFor(url);
        assert.ok(html.includes(fruit.submittedBy));
        assert.ok(html.includes(COMMUNITY_EDITORIAL_NOTE));
        for (const heading of ['How it works', 'Abilities', 'Strengths', 'Weaknesses', 'Limits and counterplay', 'Site estimates']) assert.ok(html.includes(heading), `${fruit.name}: ${heading}`);
        assert.doesNotMatch(html, /<h3>Techniques<\/h3>/);
        assert.ok(html.includes(`${fruit.ratings.attack}/100`));
        assert.ok(html.includes('href="/community/"'));
    }
});

test('catalog filters remain outside the sitemap and the catalog keeps its root canonical', () => {
    assert.ok(urls.every(url => !new URL(url).search));
    assert.ok(htmlFor(`${origin}/`).includes(`<link rel="canonical" href="${origin}/">`));
    assert.match(sitemap, /<image:loc>[^<]+\.webp<\/image:loc>/);
});

test('legacy redirects reach a final page directly in either source format', () => {
    const redirects = readFileSync(new URL('../dist/_redirects', import.meta.url), 'utf8').trim().split(/\r?\n/);
    const sources = new Set();
    for (const line of redirects) {
        const [from, to, status] = line.split(/\s+/);
        assert.equal(sources.has(from), false, `Duplicate redirect source: ${from}`);
        sources.add(from);
        if (status !== '301') continue;
        assertPageUrl(to);
        if (!to.startsWith(`${POLL_RESULTS_PATH}/`)) {
            assert.ok(urls.includes(`${origin}${to}`), `Redirect target is not a sitemap page: ${line}`);
        }
        assert.notEqual(from, to);
    }
    assert.ok(redirects.includes('/game /blind-ranking/ 301'));
    assert.ok(redirects.includes('/game/ /blind-ranking/ 301'));
});

test('poll results use the public route and old poll URLs redirect there', () => {
    const url = `${origin}${POLL_RESULTS_PATH}/`;
    const html = htmlFor(url);
    const redirects = readFileSync(new URL('../dist/_redirects', import.meta.url), 'utf8').trim().split(/\r?\n/);

    assert.ok(html.includes('<meta name="robots" content="noindex,follow">'));
    assert.ok(!sitemap.includes(url));
    assert.doesNotMatch(html, /1,379|Gum-Gum Fruit/);
    for (const route of ['/poll', '/poll/', '/poll/vote', '/poll/vote/', '/poll/thanks', '/poll/thanks/', '/8b209412-e664-439c-8a2c-44986432c757', '/8b209412-e664-439c-8a2c-44986432c757/']) {
        assert.ok(redirects.includes(`${route} ${POLL_RESULTS_PATH}/ 301`), `${route} redirects to poll results`);
    }
});
