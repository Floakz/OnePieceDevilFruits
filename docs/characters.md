# Characters

The Characters tab lives at `/characters`, separate from the fruit catalog.
Its 54 profiles cover Devil Fruit users introduced by the end of Thriller Bark
whose fruits already exist in `public/data/fruits_v16.json`. Eligibility follows
the character's first appearance, not the fruit's debut. For example, Van Augur
appears in Jaya even though his fruit is not revealed until much later. Blamenco
and Shiryu debut after the cutoff and are excluded.

Previous fruit users are included when they meet the cutoff: Ace, Whitebeard,
Absalom, and Captain John have their own profiles. Apis and Eric are labeled
non-canon and cover the anime-only Warship Island story. No other pre-cutoff
anime-only users currently have fruits in the catalog.

`src/data/characterProfiles.json` is the curated content source. Profiles have
Japanese and romanized names, a short card description, background, personality,
abilities and limitations, relationships, trivia, and a story section.
Quick facts use the character's early role and omit age, since each story can span
several years. Fruit classifications reflect what was known in the early story.
Character introductions can precede their fruit's debut: Alvida first
appears in Romance Dawn, for example.

Profiles read in this order: quick facts, story, Devil Fruit and fighting style,
personality and relationships, details and trivia, then the gallery and related
characters. There is no contents navigation or collapsed story content. The
fruit panels retain the same styling and links, including both of Blackbeard's
fruits. The `combat` paragraphs are displayed below them.

`getCharacterStory` combines `background` as an Origins subsection, `story`, and
`laterStory` into one continuous biography after quick facts. An empty `background`
omits the Origins heading for characters without a separate early history.
`story` contains the main introductory arc. Set `storyTitle` for its heading;
older profiles default to Through Arabasta or Warship Island. The optional
`laterStory` array contains titled sections with `paragraphs` covering later
manga events, including cover stories and ongoing arcs where relevant.
Keep earlier events in Origins even if they were revealed by a later flashback;
the later section should describe its own events rather than repeat the backstory.
Use connected paragraphs with clear causes and consequences, while keeping
relationship notes focused on the people involved rather than repeating plot.
React and prerendered pages use the same story order and section grouping.

The debut cutoff does not limit biographies. Later events through each character's
latest researched appearance are visible in both React and the prerendered HTML.
Short-lived characters are kept brief where the source has little to add.
The authored file retains `source` and `researchedOn` for research. The asset
generator includes only an explicit list of public profile fields, excluding
research URLs, research dates, and any unlisted editorial fields from the JSON
sent to browsers in both development and production. Those references are also
absent from the compact index and prerendered pages. Research-only edits do not
change the published biography's content hash.

Cards reuse the fruit card styles, including the floating fruit image, large
name, original names below it, and portrait beside the text. Detail pages reuse
the fruit detail layout. Related character cards include local portraits.

The roster is intentionally explicit. Adding fruits to the main catalog does
not automatically publish new characters. Full biographies load only on their
character routes.

## Pagination and loading

The list displays 12 characters per page, using the same paging controls as the
fruit catalog. Page one is `/characters`; later pages use `/characters/page/2`,
and so on. Search and group filters apply to the whole roster before paging.
Changing either filter returns to page one. Paging retains the filters, and
invalid or excessive page numbers redirect to an existing page.
The displayed total and number of pages update automatically when profiles are added.

Only the current page's cards and images are mounted. The browser loads a compact
index containing card and search fields for the roster, not all biographies.
Opening a character fetches that character's full JSON file. These requests are
cached and can be retried after a failure.

`scripts/character-data.mjs` is a Vite plugin that creates the compact index and
individual biography assets from the one authored JSON file. It serves them in
development and includes them in production builds. Filenames include content
hashes so edited biographies receive fresh URLs. No generated files need to be
edited or committed. Source changes refresh the development preview.

Every list page and detail page is included in prerendered HTML and the sitemap.
Each generated list page contains only its own cards. To change the number of
cards per page, edit `CHARACTER_PAGE_SIZE` in `src/lib/characterCatalog.js`.

## Search metadata and fruit links

Each profile has a `seoDescription`: a short, complete summary for search results
and social previews. Set `seoName` when a familiar alias should lead the page
title, such as `Mr. 5 (Gem)`. Otherwise the title uses `name`. Both fields belong
in `src/data/characterProfiles.json`; generated files need no manual changes.

`src/lib/characterSeo.js` supplies the same metadata to React and the HTML build.
It includes canonical URLs, portrait images, and page and breadcrumb structured
data. Navigation replaces the managed `page-json-ld` script so the previous
character's data cannot stay behind.

Fruit detail pages link current and previous users to published profiles when
both the name and fruit match. Names can match the profile's English, Japanese,
romanized name, or alias. This keeps Sabo's name separate from Ace's profile.
No separate link list is needed for new profiles. An optional `additionalFruits`
array uses the same `fruitId`, `fruitName`, `fruitType`, and `fruitRomanizedName`
fields as the primary fruit. Blackbeard uses it for the Tremor-Tremor Fruit.
Both fruits appear on his profile, work in search, and link back to him from
their fruit pages. Matching still checks the named user, so Whitebeard and
Blackbeard can share a fruit without sharing a profile.

## Research

The user's existing scraper was run on 2026-10-25. The initial 21 canon profiles were exported,
with 47 responses and no section errors. Full articles and available linked tabs
were used for the expanded biographies and later stories. The Warship Island
profiles use the existing fruit records and episode references. Later manga
coverage is a summary of each character’s major events, including Elbaph for
characters still active in that arc.

On 2026-12-03, the same scraper exported 32 additional candidate pages with no
section errors. Thirty-one were published; Blamenco was excluded after his debut
was checked. This export is `.thriller-bark-research.local`. The original research
and existing 23 authored profiles were retained.

To refresh research from PowerShell at the website root:

```powershell
& '..\one-piece-character-data-scraper\.venv\Scripts\python.exe' scripts\scrape-character-research.py --scraper '..\one-piece-character-data-scraper'
```

The helper imports the existing scraper without changing that repository.
It keeps the scraper's request delays, throttling and robots handling. A new
export is validated before replacing the previous complete export. Missing
profiles or section failures cause a nonzero exit. The raw export is
`.character-research.local`, ignored by Git and outside the published files.
Refreshing research does not overwrite the authored profiles.

To research candidates before adding them to the published roster, put their
wiki article URLs in a local JSON array and pass `--sources <file>` and
`--output <file.local>`. Source URLs are validated before crawling. This keeps
unreviewed profiles out of the website.

Portraits reuse the site's local art and may depict later outfits. Ace,
Whitebeard, and Absalom use their own portraits instead of the current fruit
owner's image. Captain John uses the site's neutral placeholder: the wiki's
image CDN returned HTTP 403 when his portrait was requested. Set `showFruitGallery`
to `false` when a fruit's shared gallery shows a different user, as with Absalom
and Captain John. This does not affect the fruit page's own gallery.

## Checks

```powershell
node --test tests/characterCatalog.test.mjs tests/characterPagination.test.mjs tests/characterSeo.test.mjs
npm run build
```

The checks cover roster content, pagination boundaries, filters, page URLs,
compact metadata, separate biography assets, request caching and retry,
consistent search metadata, and current and previous user links.
