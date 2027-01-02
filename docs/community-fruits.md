# Community Devil Fruits

The public selection contains seven complete fan concepts, with one concept per creator. The original 14 submissions are preserved unchanged in `src/data/communityFruitSubmissions.json`, alongside the later Wind-Wind submission. Unselected entries are archived rather than deleted.

| Selected concept | Creator | Reason |
| --- | --- | --- |
| Mold-Mold | Hersmy | Environmental control with clear material and weather constraints. |
| Basilisk-Basilisk | Slaser | A distinctive mythical transformation with venom and a gaze that can be balanced by range and eye contact. |
| Mist-Mist | LickTz | A support and infiltration Logia; this is the first of the two mist concepts in the original submission list. |
| Gamble-Gamble | SunnyGod0 | The most distinctive of this creator’s three ideas; consent and symmetrical stakes offer meaningful counterplay. |
| Rule-Rule | RoroHudzy | The most distinctive of this creator’s three ideas; rules affecting the user give it a natural tradeoff. |
| Army-Army | Oliver L | Material-dependent units provide combat, scouting, and support applications. |
| Wind-Wind | XXredoniXX | Wind transformation, rapid travel, and destructive storms constrained by range, elemental counters, and heavy stamina drain. |

Duplicate-Duplicate, Discharge-Discharge, Bubble-Bubble, Water-Water, Serpent, the second Mist-Mist, Cleave-Cleave, and King Gorilla remain in the archive. The selection favors varied mechanics and clear constraints; it is an editorial choice, not a vote result.

## Content and attribution

`src/lib/communityFruitCatalog.js` holds the current profiles and their stable slugs. The old `communityFruits.js` import remains as a compatibility re-export. Community pages live at `/community/<slug>/`; they are not mixed into franchise fruit data, character profiles, or games.

Credit the original creator prominently. The expanded abilities, numerical limits, and ratings are fictional editorial interpretations. The seven current illustrations were generated as site concept art and are credited separately from the concept’s creator. Transparent WebP files live in `public/images/community/`; preserve the source PNGs in the image-generation output folder. Future artwork is optional and must have an `imageCredit` when supplied. Do not invent Japanese names, manga appearances, official users, or creator statements.

Wind-Wind retains XXredoniXX’s supplied 5,000-metre range and attack durations of 5 seconds to 10 minutes. Its near-instant travel is bounded by that range and requires wind at the destination. The archive preserves all supplied sections; the public profile edits them for clarity and adds site-estimated ratings. Its transparent illustration is generated site concept art, with XXredoniXX credited for the original fruit concept.

## Adding a concept

1. Ask for the creator’s public credit, name and type, short summary, two-paragraph overview, at least three abilities, three strengths, three specific weaknesses, and range/duration/cost/counterplay.
2. Resolve missing or contradictory information with the creator before publishing. Water and Seastone alone do not count as specific weaknesses.
3. Add editorial attack, defense, utility, and power scores from 0–100, plus an explanation. The creator does not need to supply these scores. Artwork and Japanese names are optional.
4. Archive the original submission, add the complete profile, and keep only one selected concept per creator. Preserve established slugs when improving a profile.
5. Run `node --test tests/communityFruits.test.mjs`, then `npm run build` and `node --test tests/builtPageUrls.test.mjs`. The prerender step rejects incomplete profiles, invalid scores, duplicate names/slugs, and repeat creators. It writes the catalog and every profile into the sitemap and static output for direct visits.

The submission requirements are collapsed by default below the catalog. The introduction’s submission link opens the disclosure before scrolling to it. Its email link opens a draft with all required fields. No email is sent automatically, and new submissions are reviewed manually. Community retention polls are a future feature; this change adds no voting, retention results, or automatic publication.
