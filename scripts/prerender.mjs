import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { BLIND_RANKING_PAGE } from '../src/lib/blindRanking.js';
import { FINDER_PAGE } from '../src/lib/fruitFinder.js';
import { GUESSER_PAGE } from '../src/lib/fruitGuesser.js';
import { paginateCharacters, characterPageUrl, CHARACTER_INTRO, getCharacterFruits, getCharacterStory } from '../src/lib/characterCatalog.js';
import { getCharacterSeo, getCharactersSeo } from '../src/lib/characterSeo.js';
import { findFruitUserCharacter } from '../src/lib/characterLinks.js';
import { FOOTER_NAVIGATION } from '../src/lib/footerNavigation.js';
import { LEGAL_DOCUMENTS } from '../src/lib/legalDocuments.js';
import { POLL_ENABLED, POLL_RESULTS_PREVIEW_PATH, POLL_YEAR } from '../src/lib/pollConfig.js';
import { normalizeStructuredDataUrls, siteUrl, withTrailingSlash } from '../src/lib/siteUrls.js';
import { DEVIL_FRUIT_GUIDE } from '../src/lib/devilFruitGuide.js';
import communityFruits, { COMMUNITY_DESCRIPTION, COMMUNITY_EDITORIAL_NOTE, COMMUNITY_PATH, COMMUNITY_SUBMISSION_EMAIL, COMMUNITY_SUBMISSION_FIELDS, communityFruitPath, getCommunityFruitSeo, validateCommunityFruits } from '../src/lib/communityFruitCatalog.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist");
const SITE = "https://onepiecedevilfruits.com";
const CDN = "https://cd-opf.pages.dev";

const communityErrors = validateCommunityFruits(communityFruits);
if (communityErrors.length) throw new Error(`Incomplete community catalog:\n${communityErrors.join('\n')}`);

const escapeHtml = (value = "") => String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

const escapeXml = escapeHtml;

const slugify = (value = "") => String(value)
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const cleanDescription = (value = "") => {
    const normalized = String(value).replace(/\s+/g, " ").trim();
    if (normalized.length <= 158) return normalized;
    return `${normalized.slice(0, 155).replace(/\s+\S*$/, "")}…`;
};

const fruitData = JSON.parse(await readFile(path.join(ROOT, "public", "data", "fruits_v16.json"), "utf8"));
const characterData = JSON.parse(await readFile(path.join(ROOT, "src", "data", "characterProfiles.json"), "utf8"));
const quizDirectory = path.join(ROOT, "src", "lib", "quizzes", "allQuizzes");
const quizFiles = (await readdir(quizDirectory)).filter((file) => file.endsWith(".json"));
const quizData = await Promise.all(
    quizFiles.map(async (file) => JSON.parse(await readFile(path.join(quizDirectory, file), "utf8")))
);
const shell = await readFile(path.join(DIST, "index.html"), "utf8");

function jsonLd(value) {
    return JSON.stringify(value).replaceAll("<", "\\u003c");
}

function headTags({ title, description, canonical, image, type = "website", structuredData, noindex = false }) {
    const tags = [
        `<title>${escapeHtml(title)}</title>`,
        `<meta name="description" content="${escapeHtml(description)}">`,
        `<link rel="canonical" href="${escapeHtml(canonical)}">`,
        `<meta property="og:site_name" content="One Piece Devil Fruits">`,
        `<meta property="og:type" content="${escapeHtml(type)}">`,
        `<meta property="og:title" content="${escapeHtml(title)}">`,
        `<meta property="og:description" content="${escapeHtml(description)}">`,
        `<meta property="og:url" content="${escapeHtml(canonical)}">`,
        `<meta name="twitter:card" content="${image ? "summary_large_image" : "summary"}">`,
        `<meta name="twitter:title" content="${escapeHtml(title)}">`,
        `<meta name="twitter:description" content="${escapeHtml(description)}">`,
    ];

    if (image) {
        tags.push(`<meta property="og:image" content="${escapeHtml(image)}">`);
        tags.push(`<meta name="twitter:image" content="${escapeHtml(image)}">`);
    }
    if (noindex) tags.push('<meta name="robots" content="noindex,follow">');
    if (structuredData) tags.push(`<script id="page-json-ld" data-page-url="${escapeHtml(canonical)}" type="application/ld+json">${jsonLd(structuredData)}</script>`);
    return tags.join("\n    ");
}

const footerNavigation = `<footer class="site-footer"><p class="footer-brand">One Piece Devil Fruits</p>
    <nav class="footer-navigation" aria-label="Footer">${FOOTER_NAVIGATION.map(([heading, links]) => `
        <div><h2>${escapeHtml(heading)}</h2><ul>${links.map(([label, route]) =>
            `<li><a href="${escapeHtml(route)}">${escapeHtml(label)}</a></li>`).join('')}</ul></div>`).join('')}
    </nav></footer>`;

function renderDocument(metadata, content) {
    const normalizedMetadata = {
        ...metadata,
        canonical: withTrailingSlash(metadata.canonical),
        structuredData: normalizeStructuredDataUrls(metadata.structuredData),
    };
    const pageContent = `${content}${footerNavigation}`.replace(/(\bhref=")([^"<>]+)(")/g,
        (_match, before, href, after) => `${before}${withTrailingSlash(href)}${after}`);
    const withoutManagedHead = shell
        .replace(/<title>[\s\S]*?<\/title>/i, "")
        .replace(/\s*<meta name="description"[^>]*>/gi, "")
        .replace(/\s*<link rel="canonical"[^>]*>/gi, "")
        .replace(/\s*<meta property="og:[^"]+"[^>]*>/gi, "")
        .replace(/\s*<meta name="twitter:[^"]+"[^>]*>/gi, "");

    return withoutManagedHead
        .replace("</head>", `    ${headTags(normalizedMetadata)}\n</head>`)
        .replace('<div id="root"></div>', () => `<div id="root">${pageContent}</div>`);
}

async function writeRoute(route, html) {
    const directory = route === "/" ? DIST : path.join(DIST, route.replace(/^\//, ""));
    await mkdir(directory, { recursive: true });
    await writeFile(path.join(directory, "index.html"), html, "utf8");
}

function breadcrumb(items) {
    return {
        "@type": "BreadcrumbList",
        itemListElement: items.map((item, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: item.name,
            item: `${SITE}${item.path}`,
        })),
    };
}

function fruitLinks(items) {
    return `<ul class="prerender-fruit-list">${items.map((fruit) => `
        <li>
            <a href="/fruit/${slugify(fruit.name)}">
                <img src="${CDN}/fruits/${escapeHtml(fruit.id)}.webp" alt="${escapeHtml(fruit.name)}" width="110" height="100" loading="lazy">
                <strong>${escapeHtml(fruit.name)}</strong>
                ${fruit.japaneseName ? `<span lang="ja">${escapeHtml(fruit.japaneseName)}</span>` : ""}
                ${fruit.romanizedName ? `<span>${escapeHtml(fruit.romanizedName)}</span>` : ""}
            </a>
        </li>`).join("")}</ul>`;
}

function fruitUserLink(fruitId, name) {
    const character = findFruitUserCharacter(characterData, fruitId, name);
    return character ? `<a href="/characters/${character.slug}">${escapeHtml(name)}</a>` : escapeHtml(name || 'Unknown');
}

const prerenderStyle = `<style>
    .prerender-page{max-width:1200px;margin:40px auto;padding:20px;color:#fff}.prerender-page a{color:inherit}
    .prerender-page nav{align-items:flex-start;padding:0}.prerender-fruit-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:20px;list-style:none;padding:0}
    .prerender-fruit-list a{display:flex;min-height:220px;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:20px;border:1px solid #1869ff;border-radius:16px;background:#011a48;text-align:center;text-decoration:none}
    .prerender-fruit-list img{object-fit:contain}.prerender-fruit-list span{color:#b9cef3}.prerender-detail{max-width:900px;margin:40px auto;padding:24px;color:#fff}.prerender-detail img{max-width:220px;height:auto;object-fit:contain}
</style>`;

const listingPages = [
    { route: "/", label: "All Devil Fruits", category: null, title: "All Devil Fruits — Complete List, Types, Users & Powers", description: "Explore every known One Piece Devil Fruit, including English, Japanese and romanized names, users, types, powers and detailed abilities." },
    { route: "/paramecia", label: "Paramecia Devil Fruits", category: "Paramecia", title: "Paramecia Devil Fruits — Complete List & Users", description: "Browse all known Paramecia Devil Fruits with their English, Japanese and romanized names, users, powers and abilities." },
    { route: "/logia", label: "Logia Devil Fruits", category: "Logia", title: "Logia Devil Fruits — Complete List & Users", description: "Browse all known Logia Devil Fruits with their English, Japanese and romanized names, users, powers and abilities." },
    { route: "/zoan", label: "Zoan Devil Fruits", category: "Zoan", title: "Zoan Devil Fruits — Complete List & Users", description: "Browse all known Zoan Devil Fruits with their English, Japanese and romanized names, users, powers and abilities." },
];

for (const page of listingPages) {
    const fruits = page.category ? fruitData.filter((fruit) => fruit.type?.includes(page.category)) : fruitData;
    const canonical = `${SITE}${page.route === "/" ? "/" : page.route}`;
    const structuredData = {
        "@context": "https://schema.org",
        "@graph": [
            ...(page.route === "/" ? [{
                "@type": "WebSite",
                "@id": `${SITE}/#website`,
                url: `${SITE}/`,
                name: "One Piece Devil Fruits",
                alternateName: "onepiecedevilfruits.com",
            }] : []),
            breadcrumb([{ name: "Home", path: "/" }, ...(page.route === "/" ? [] : [{ name: page.label, path: page.route }])]),
            { "@type": "CollectionPage", name: page.label, url: canonical, description: page.description, mainEntity: { "@type": "ItemList", numberOfItems: fruits.length, itemListElement: fruits.map((fruit, index) => ({ "@type": "ListItem", position: index + 1, url: `${SITE}/fruit/${slugify(fruit.name)}`, name: fruit.name })) } },
        ],
    };
    const guide = page.route === '/' ? `<details><summary>${escapeHtml(DEVIL_FRUIT_GUIDE.title)}</summary><p>${escapeHtml(DEVIL_FRUIT_GUIDE.intro)}</p><p>${escapeHtml(DEVIL_FRUIT_GUIDE.context)}</p><p>${escapeHtml(DEVIL_FRUIT_GUIDE.drawback)}</p><ul>${DEVIL_FRUIT_GUIDE.types.map(type => `<li><a href="${type.path}">${escapeHtml(type.name)}</a>: ${escapeHtml(type.description)}</li>`).join('')}</ul></details>` : '';
    const content = `${prerenderStyle}<main class="prerender-page"><nav aria-label="Breadcrumb"><a href="/">Home</a></nav><h1>${escapeHtml(page.label)}</h1><p>${escapeHtml(page.description)}</p>${guide}${fruitLinks(fruits)}</main>`;
    await writeRoute(page.route, renderDocument({ title: page.title, description: page.description, canonical, structuredData }, content));
}

for (const fruit of fruitData) {
    const slug = slugify(fruit.name);
    const route = `/fruit/${slug}`;
    const canonical = `${SITE}${route}`;
    const categoryPath = fruit.type?.includes("Logia") ? "/logia" : fruit.type?.includes("Zoan") ? "/zoan" : "/paramecia";
    const title = `${fruit.name}${fruit.romanizedName ? ` (${fruit.romanizedName})` : ""} | One Piece Devil Fruits`;
    const description = cleanDescription(`${fruit.name}${fruit.romanizedName ? `, or ${fruit.romanizedName}` : ""}, is a ${fruit.type || "Devil Fruit"}${fruit.user ? ` used by ${fruit.user}` : ""}. ${fruit.about || "See its powers, names and details."}`);
    const image = `${CDN}/fruits/${fruit.id}.webp`;
    const crumbs = breadcrumb([
        { name: "Home", path: "/" },
        { name: `${fruit.type || "Devil Fruit"} Fruits`, path: categoryPath },
        { name: fruit.name, path: route },
    ]);
    const structuredData = {
        "@context": "https://schema.org",
        "@graph": [
            crumbs,
            { "@type": "WebPage", name: fruit.name, alternateName: [fruit.romanizedName, fruit.japaneseName].filter(Boolean), url: canonical, description, image, about: { "@type": "Thing", name: fruit.name, alternateName: [fruit.romanizedName, fruit.japaneseName].filter(Boolean), description: fruit.about } },
        ],
    };
    const content = `${prerenderStyle}<main class="prerender-detail"><nav aria-label="Breadcrumb"><a href="/">Home</a> / <a href="${categoryPath}">${escapeHtml(fruit.type || "Devil Fruits")}</a> / <span>${escapeHtml(fruit.name)}</span></nav><article><img src="${image}" alt="${escapeHtml(fruit.name)}" width="220" height="200"><h1>${escapeHtml(fruit.name)}</h1>${fruit.japaneseName ? `<p lang="ja">${escapeHtml(fruit.japaneseName)}</p>` : ""}${fruit.romanizedName ? `<p>${escapeHtml(fruit.romanizedName)}</p>` : ""}<h2>About ${escapeHtml(fruit.name)}</h2><p>${escapeHtml(fruit.about || "Details coming soon.")}</p><dl><dt>Type</dt><dd>${escapeHtml(fruit.type || "Unknown")}</dd><dt>User</dt><dd>${fruitUserLink(fruit.id, fruit.user)}</dd><dt>Previous user</dt><dd>${fruitUserLink(fruit.id, fruit.previousUser)}</dd><dt>Debut arc</dt><dd>${escapeHtml(fruit.debutArc || "Unknown")}</dd><dt>Name meaning</dt><dd>${escapeHtml(fruit.nameMeaning || "Unknown")}</dd></dl></article></main>`;
    await writeRoute(route, renderDocument({ title, description, canonical, image, type: "article", structuredData }, content));
}

const characterRoutes = [];
const paragraphs = items => items.map(text => `<p>${escapeHtml(text)}</p>`).join('');
const characterNames = character => `<p lang="ja">${escapeHtml(character.japaneseName)}</p><p>${escapeHtml(character.romanizedName)}</p><p>${escapeHtml(character.alias)}</p>${character.canon === false ? '<p>Non-canon</p>' : ''}`;
const characterLinks = items => `<ul class="prerender-fruit-list">${items.map(character => `<li><a href="/characters/${character.slug}"><img src="${character.portrait}" alt="${escapeHtml(character.name)}" width="120" height="160" loading="lazy"><strong>${escapeHtml(character.name)}</strong>${characterNames(character)}</a></li>`).join('')}</ul>`;
const characterListPages = paginateCharacters(characterData).totalPages;
for (let page = 1; page <= characterListPages; page++) {
    const { visible, currentPage, totalPages, rangeStart, rangeEnd } = paginateCharacters(characterData, { page });
    const route = characterPageUrl(currentPage);
    characterRoutes.push(route);
    const seo = getCharactersSeo(currentPage);
    const firstPage = Math.max(1, Math.min(currentPage - 1, totalPages - 2));
    const pages = Array.from({ length: Math.min(3, totalPages) }, (_, index) => firstPage + index);
    const navigation = totalPages > 1 ? `<nav class="fruitPagination" aria-label="Character list pages">
        ${currentPage > 1 ? `<a href="${characterPageUrl(currentPage - 1)}" rel="prev">Previous</a>` : ''}
        <div class="fruitPaginationPages">${pages.map(number => number === currentPage ? `<span aria-current="page">${number}</span>` : `<a href="${characterPageUrl(number)}" aria-label="Page ${number}">${number}</a>`).join('')}</div>
        ${currentPage < totalPages ? `<a href="${characterPageUrl(currentPage + 1)}" rel="next">Next</a>` : ''}
        </nav>` : '';
    await writeRoute(route, renderDocument({
        ...seo, structuredData: seo.jsonLd,
    }, `${prerenderStyle}<main class="prerender-page"><a href="/">Devil Fruits</a><h1>One Piece Characters</h1><p>${escapeHtml(CHARACTER_INTRO)}</p><p>${rangeStart}–${rangeEnd} of ${characterData.length} characters</p>${characterLinks(visible)}${navigation}</main>`));
}

for (const character of characterData) {
    const route = `/characters/${character.slug}`;
    characterRoutes.push(route);
    const seo = getCharacterSeo(character);
    const story = getCharacterStory(character);
    const related = characterData.filter(other => other.slug !== character.slug && other.group === character.group).slice(0, 3);
    const facts = [['Group', character.group], ['Early role', character.role], ['Debut arc', character.debutArc], ['First appearance', character.firstAppearance], ['Birthday', character.birthday], ['Height', character.height]].filter(([, value]) => value);
    const content = `${prerenderStyle}<main class="prerender-detail">
        <a href="/characters">Characters</a><article>
        <h1>${escapeHtml(character.name)}</h1>${characterNames(character)}
        <img src="${character.portrait}" alt="${escapeHtml(character.name)}" width="200" height="260">
        <p>${escapeHtml(character.about)}</p>
        <h2>Quick facts</h2><dl>${facts.map(([label, value]) => `<dt>${label}</dt><dd>${escapeHtml(value)}</dd>`).join('')}</dl>
        <section id="story" aria-labelledby="story-title"><h2 id="story-title">${escapeHtml(character.name)}’s story</h2>${story.sections.map(section => `<section><h3>${escapeHtml(section.title)}</h3>${paragraphs(section.paragraphs)}</section>`).join('')}</section>
        <section id="abilities"><h2>Devil Fruit and fighting style</h2><h3>${escapeHtml(character.fruitName)}</h3>${paragraphs(character.combat)}
        ${getCharacterFruits(character).map(fruit => `<a href="/fruit/${slugify(fruit.fruitName)}">${escapeHtml(fruit.fruitName)} details</a>`).join(' ')}</section>
        <section id="personality"><h2>Personality and relationships</h2><section><h3>Personality</h3>${paragraphs(character.personality)}</section>
        <section id="relationships"><h3>Relationships</h3><dl>${character.relationships.map(relationship => `<dt>${escapeHtml(relationship.name)}</dt><dd>${escapeHtml(relationship.text)}</dd>`).join('')}</dl></section></section>
        <h2>Details and trivia</h2><ul>${character.details.map(detail => `<li>${escapeHtml(detail)}</li>`).join('')}</ul>
        </article><section><h2>More familiar faces</h2>${characterLinks(related)}</section></main>`;
    await writeRoute(route, renderDocument({ ...seo, structuredData: seo.jsonLd }, content));
}

const communityRoutes = communityFruits.map(communityFruitPath);
const communityLinks = `<ul class="prerender-fruit-list">${communityFruits.map(fruit => `<li><a href="${communityFruitPath(fruit)}">${fruit.image ? `<img src="${escapeHtml(fruit.image)}" alt="${escapeHtml(`${fruit.name} — ${fruit.imageCredit}`)}" width="128" height="128" loading="lazy">` : ''}<span>Created by <strong>${escapeHtml(fruit.submittedBy)}</strong></span><strong>${escapeHtml(fruit.name)}</strong><span>${escapeHtml(fruit.type)}</span><p>${escapeHtml(fruit.about)}</p></a></li>`).join('')}</ul>`;
const submissionGuide = `<details id="submit-fruit"><summary>Submit a Devil Fruit</summary><p>Send a complete concept for review. Artwork and Japanese names are optional; the site adds editorial ratings.</p><dl>${COMMUNITY_SUBMISSION_FIELDS.map(([label, hint]) => `<dt>${escapeHtml(label)}</dt><dd>${escapeHtml(hint)}</dd>`).join('')}</dl><a href="${escapeHtml(COMMUNITY_SUBMISSION_EMAIL)}">Email your concept</a></details>`;
await writeRoute(COMMUNITY_PATH, renderDocument({
    title: 'Community Devil Fruits — Fan-Made Powers & Abilities', description: COMMUNITY_DESCRIPTION, canonical: siteUrl(COMMUNITY_PATH),
    structuredData: { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Community Devil Fruits', url: siteUrl(COMMUNITY_PATH), description: COMMUNITY_DESCRIPTION, mainEntity: { '@type': 'ItemList', numberOfItems: communityFruits.length, itemListElement: communityFruits.map((fruit, index) => ({ '@type': 'ListItem', position: index + 1, name: fruit.name, url: siteUrl(communityFruitPath(fruit)) })) } },
}, `${prerenderStyle}<main class="prerender-page"><h1>Community Devil Fruits</h1><p>${escapeHtml(COMMUNITY_DESCRIPTION)}</p><p>${escapeHtml(COMMUNITY_EDITORIAL_NOTE)}</p>${communityLinks}${submissionGuide}</main>`));

const communityList = items => `<ul>${items.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`;
for (const fruit of communityFruits) {
    const { jsonLd, ...seo } = getCommunityFruitSeo(fruit);
    const content = `${prerenderStyle}<main class="prerender-detail">
        <nav aria-label="Breadcrumb"><a href="/">Home</a> / <a href="${COMMUNITY_PATH}">Community fruits</a> / <span>${escapeHtml(fruit.name)}</span></nav>
        <article>${fruit.image ? `<img src="${escapeHtml(fruit.image)}" alt="${escapeHtml(`${fruit.name} — ${fruit.imageCredit}`)}" width="180" height="200"><p>${escapeHtml(fruit.imageCredit)}</p>` : ''}<h1>${escapeHtml(fruit.name)}</h1><p>Fan-made ${escapeHtml(fruit.type)} · Created by <strong>${escapeHtml(fruit.submittedBy)}</strong></p>
        <p>${escapeHtml(fruit.about)}</p><p>${escapeHtml(COMMUNITY_EDITORIAL_NOTE)}</p>
        <section id="overview"><h2>How it works</h2>${paragraphs(fruit.overview)}</section>
        <section id="abilities"><h2>Abilities</h2>${communityList(fruit.abilities)}</section>
        <section id="strengths"><h2>Strengths</h2>${communityList(fruit.strengths)}</section>
        <section id="weaknesses"><h2>Weaknesses</h2>${communityList(fruit.weaknesses)}<p>Like other Devil Fruit users, this user is weakened by immersion in water and by Seastone.</p></section>
        <section><h2>Limits and counterplay</h2><dl>${Object.entries(fruit.limits).map(([label, value]) => `<dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd>`).join('')}</dl></section>
        <section id="stats"><h2>Stats — Site estimates</h2><dl>${Object.entries({ ...fruit.ratings, power: fruit.power }).map(([label, value]) => `<dt>${escapeHtml(label)}</dt><dd>${value}/100</dd>`).join('')}</dl><p>${escapeHtml(fruit.ratingNotes)}</p></section>
        </article><a href="${COMMUNITY_PATH}">All community fruits</a></main>`;
    await writeRoute(communityFruitPath(fruit), renderDocument({ ...seo, type: 'article', structuredData: jsonLd }, content));
}

const utilityPages = [
    ["/fruit-finder", "Devil Fruit Finder", FINDER_PAGE.description],
    [GUESSER_PAGE.path, "Fruit Guesser", GUESSER_PAGE.description],
    ["/crew-wars", "Crew Wars", "Build your One Piece crew and test it in Crew Wars."],
    [BLIND_RANKING_PAGE.path, "Devil Fruit Blind Ranking", BLIND_RANKING_PAGE.description],
    ["/grand-run", "Grand Run", "Play Grand Run and test your One Piece knowledge and reflexes."],
    ["/daily-fight", "Daily Fight", "Choose the winner in today's One Piece character matchup."],
    ["/quizzes", "One Piece Quizzes", "Test your One Piece knowledge with character, story and Devil Fruit quizzes."],
];

for (const [route, heading, description] of utilityPages) {
    const canonical = `${SITE}${route}`;
    const page = route === BLIND_RANKING_PAGE.path ? BLIND_RANKING_PAGE : route === '/fruit-finder' ? FINDER_PAGE : route === GUESSER_PAGE.path ? GUESSER_PAGE : null;
    const structuredData = page?.jsonLd || { "@context": "https://schema.org", "@graph": [breadcrumb([{ name: "Home", path: "/" }, { name: heading, path: route }]), { "@type": "WebPage", name: heading, url: canonical, description }] };
    const content = `${prerenderStyle}<main class="prerender-page"><nav aria-label="Breadcrumb"><a href="/">Home</a> / <span>${escapeHtml(heading)}</span></nav><h1>${escapeHtml(heading)}</h1><p>${escapeHtml(description)}</p></main>`;
    await writeRoute(route, renderDocument({ title: page?.title || `${heading} | One Piece Devil Fruits`, description, canonical, structuredData }, content));
}

// Direct visits need real files so Netlify does not serve the 404 shell before React loads.
const pollPages = POLL_ENABLED ? [
    {
        route: '/poll',
        heading: `Community's Favorite Devil Fruits ${POLL_YEAR}`,
        title: `Community's Favorite Devil Fruits ${POLL_YEAR} | One Piece Devil Fruits`,
        description: `Rank your top three Devil Fruits in the ${POLL_YEAR} community poll. Your vote is final; results are hidden until the end-of-year reveal.`,
    },
    {
        route: '/poll/vote',
        heading: 'Build your top 3',
        title: `Vote - Community's Favorite Devil Fruits ${POLL_YEAR}`,
        description: `Choose and rank your top three Devil Fruits in the ${POLL_YEAR} community poll.`,
        noindex: true,
    },
    {
        route: '/poll/thanks',
        heading: 'Checking for your ballot...',
        title: `Thanks for Voting - Community Poll ${POLL_YEAR}`,
        description: 'Check your Devil Fruit community poll ballot.',
        noindex: true,
    },
    {
        route: POLL_RESULTS_PREVIEW_PATH,
        heading: `${POLL_YEAR} community poll results`,
        title: `Community Poll ${POLL_YEAR} Results | One Piece Devil Fruits`,
        description: `See the ${POLL_YEAR} community's top Devil Fruits, poll statistics, and voting highlights.`,
        noindex: true,
    },
] : [];

for (const { route, heading, ...metadata } of pollPages) {
    const content = `${prerenderStyle}<main class="prerender-page"><h1>${escapeHtml(heading)}</h1><p>${escapeHtml(metadata.description)}</p></main>`;
    await writeRoute(route, renderDocument({ ...metadata, canonical: siteUrl(route) }, content));
}

const legalPages = Object.values(LEGAL_DOCUMENTS);
for (const { path: route, seo } of legalPages) {
    const html = await readFile(path.join(ROOT, `${route.slice(1)}.txt`), 'utf8');
    await writeRoute(route, renderDocument(seo, `<main class="legal-document">${html}</main>`));
}

for (const quiz of quizData) {
    const slug = slugify(quiz.title);
    const route = `/quizzes/${slug}`;
    const canonical = `${SITE}${route}`;
    const image = `${CDN}/quizzes/${quiz.id}/cover.webp`;
    const title = `${quiz.title} | One Piece Quizzes`;
    const description = cleanDescription(quiz.description);
    const structuredData = {
        "@context": "https://schema.org",
        "@graph": [
            breadcrumb([
                { name: "Home", path: "/" },
                { name: "One Piece Quizzes", path: "/quizzes" },
                { name: quiz.title, path: route },
            ]),
            { "@type": "WebPage", name: quiz.title, url: canonical, description, image },
        ],
    };
    const content = `${prerenderStyle}<main class="prerender-detail"><nav aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/quizzes">One Piece Quizzes</a> / <span>${escapeHtml(quiz.title)}</span></nav><article><img src="${image}" alt="${escapeHtml(quiz.title)}" width="640" height="360"><h1>${escapeHtml(quiz.title)}</h1><p>${escapeHtml(description)}</p></article></main>`;
    await writeRoute(route, renderDocument({ title, description, canonical, image, type: "article", structuredData }, content));
}

const sitemapUrls = ["/", COMMUNITY_PATH, ...communityRoutes, ...listingPages.slice(1).map((page) => page.route), ...utilityPages.map(([route]) => route), ...pollPages.filter(page => !page.noindex).map(page => page.route), ...legalPages.map(page => page.path), ...characterRoutes, ...fruitData.map((fruit) => `/fruit/${slugify(fruit.name)}`), ...quizData.map((quiz) => `/quizzes/${slugify(quiz.title)}`)];
const fruitByRoute = new Map(fruitData.map((fruit) => [`/fruit/${slugify(fruit.name)}`, fruit]));
const quizByRoute = new Map(quizData.map((quiz) => [`/quizzes/${slugify(quiz.title)}`, quiz]));
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${sitemapUrls.map((route) => {
    const fruit = fruitByRoute.get(route);
    const quiz = quizByRoute.get(route);
    const imageEntry = fruit
        ? `<image:image><image:loc>${escapeXml(`${CDN}/fruits/${fruit.id}.webp`)}</image:loc><image:title>${escapeXml(fruit.name)}</image:title></image:image>`
        : quiz
            ? `<image:image><image:loc>${escapeXml(`${CDN}/quizzes/${quiz.id}/cover.webp`)}</image:loc><image:title>${escapeXml(quiz.title)}</image:title></image:image>`
            : "";
    return `  <url><loc>${escapeXml(siteUrl(route))}</loc>${imageEntry}</url>`;
}).join("\n")}
</urlset>\n`;
await writeFile(path.join(DIST, "sitemap.xml"), sitemap, "utf8");
await writeFile(path.join(DIST, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`, "utf8");

const redirects = new Map();
for (const fruit of fruitData) {
    const canonical = `/fruit/${slugify(fruit.name)}`;
    redirects.set(`/fruit/${fruit.id}`, canonical);
    const romanized = slugify(fruit.romanizedName);
    if (romanized && romanized !== slugify(fruit.name)) redirects.set(`/fruit/${romanized}`, canonical);
}
for (const quiz of quizData) {
    redirects.set(`/quizzes/${quiz.id}`, `/quizzes/${slugify(quiz.title)}`);
}
const redirectLines = [
    ...[
        ['/game', '/blind-ranking'],
        ['/fruits', '/'],
        ['/fruits/community', '/community'],
        ['/fruit-battle', '/crew-wars'],
        ...redirects,
    ].flatMap(([from, to]) => {
        const target = withTrailingSlash(to);
        return [...new Set([from, withTrailingSlash(from)])]
            .filter(source => source !== target)
            .map(source => `${source} ${target} 301`);
    }),
    "/* /404.html 404",
];
await writeFile(path.join(DIST, "_redirects"), `${redirectLines.join("\n")}\n`, "utf8");

const notFoundContent = `${prerenderStyle}<main class="prerender-page"><h1>Page not found</h1><p>The page you requested does not exist.</p><p><a href="/">Browse all Devil Fruits</a></p></main>`;
await writeFile(path.join(DIST, "404.html"), renderDocument({ title: "Page Not Found | One Piece Devil Fruits", description: "The requested page could not be found.", canonical: `${SITE}/404`, noindex: true }, notFoundContent), "utf8");

console.log(`Prerendered ${fruitData.length} fruit pages, ${communityFruits.length} community fruit pages, ${characterData.length} character pages, ${quizData.length} quiz pages, ${listingPages.length + utilityPages.length + pollPages.length + characterListPages + 1} index pages and ${legalPages.length} legal pages.`);
