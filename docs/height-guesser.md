# Height Guesser

`/height-guesser/` gives the player seven different characters, with exactly one
submission per character. Seven distinct reference objects are chosen randomly
from a pool of twenty. A reference object appears on the left and a
stylized full-body character outline appears on the right. The slider changes the
estimated height from 50 to 700 cm, starting at 150 cm for every character. The
buttons change it by 10 cm; keyboard arrow keys change it by 1 cm.

Both outlines share a ground line and centimeters-to-pixels scale. The view fits
both height and width. New-game references are at most 300 cm tall, with a
180 cm minimum camera extent so smaller characters stay readable. Fitting the
view before submission depends only on the chosen object and the player's
estimate, never on the hidden answer. After submitting, a cyan outline shows the
correct size against the gold estimate. A large result banner above the
silhouettes announces the points earned and shows the submitted and actual
heights together. Its color and named badge reflect the points tier. Focus moves
to this banner. Controls lock until Next, and the
final round leads to a seven-answer review and a spotter rank.

Each answer earns `max(0, round(1000 * (1 - abs(guess - actual) / actual)))` points.
An exact answer earns 1,000, an estimate 10% off earns 900, and an estimate at
least 100% off earns zero. Seven answers are summed for a maximum of 7,000.

The per-guess tiers also appear in the menu, results and saved answer details:

| Points | Tier / color |
| --- | --- |
| 950–1,000 | Gold |
| 750–949 | Silver |
| 500–749 | Bronze |
| 0–499 | Off target / red |

Tier labels accompany the colors so feedback does not depend on color alone.
The score formula remains unchanged.

## Spotter ranks

Ranks are awarded from the final score, with a ladder inspired by Crew Wars.
The result shows the player's role, progress toward 7,000, and the points needed
for the next role. The menu centers Play and Records, with short explanatory
paragraphs between the title and buttons. A compact points legend sits with the
preview, and an expandable rank guide follows;
taglines, verdict phrases, repeated hints and rank descriptions are omitted.
Personal bests and
saved games also show their ranks. Ranks are derived from saved scores, so
existing records gain ranks without a storage migration.

| Minimum score | Rank |
| --- | --- |
| 0 | Daydreaming Deckhand |
| 1,750 | Rookie Lookout |
| 3,500 | Sharp-Eyed Scout |
| 4,900 | Seasoned Lookout |
| 5,600 | Professional Spotter |
| 6,300 | Grand Line Surveyor |
| 6,860 | Observation Master |
| 7,000 | Legendary Spotter |

## Data and artwork

The pool contains all **45 characters with confirmed heights** among the 54
existing character profiles, with explicit numeric values in
`src/data/heightGuesserCharacters.json`. All values come from the existing
`height` fields in `src/data/characterProfiles.json`, whose profiles retain their
research references. Their heights range from Chopper at 90 cm to Moria at
692 cm. Moria, Kuma, Whitebeard and Jozu exceed 400 cm; the 700 cm slider limit
keeps all 45 characters playable. Luffy uses 172 cm before the timeskip, Brook uses 266 cm
before the timeskip, and Chopper uses his 90 cm hybrid form. Timeskip labels are
hidden throughout the game, including old history entries. Relevant form labels
such as Hybrid form remain visible; redundant Human/Base form labels are hidden.
The nine profiles without a confirmed height
remain excluded: Lassoo, Apis, Eric, Pierre, Funkfreed, Shu, Very Good, Sharinguru
and John. The game loads this compact table instead
of full biographies. The twenty object heights are fixed game references, not
universal measurements of real objects.

The 20 active references include a crate, door, car, street lamp, container,
barrel, treasure chest, chair, table, bicycle, refrigerator, phone booth, vending
machine, anchor, rowboat, garden shed, motorcycle, parking meter, potted palm and
fire hydrant. Large sailboat, house, bus, traffic-light, palm-tree and lighthouse
entries are retained for existing saved games but excluded from new selection.
Objects do not repeat within a new game.

The original 12-character atlas is
[`public/images/games/height-guesser/characters.png`](../public/images/games/height-guesser/characters.png),
a 1448 × 1086 transparent PNG generated using the **built-in image generation
tool**. The expansion adds 33 characters in three additional transparent atlases:

- [`characters-2.png`](../public/images/games/height-guesser/characters-2.png): Alvida through Drophy.
- [`characters-3.png`](../public/images/games/height-guesser/characters-3.png): Pell through Kaku.
- [`characters-4.png`](../public/images/games/height-guesser/characters-4.png): Blueno through Doc Q.

The three sheets use the built-in image generation tool; their exact prompts are
saved in [`height-guesser-expansion-prompts.json`](height-guesser-expansion-prompts.json).
The final sheet includes three unused reference characters in its spare cells.
The original artwork and the heights already used by the game are preserved.
Each table entry defines a crop and, for new characters, an atlas identifier.
SVG filters render
the alpha as a colored outline with a faint fill, keeping the original generated
file unchanged. A continuous alpha transfer and a small Gaussian filter smooth
the contours instead of using a hard binary alpha cutoff. SVG geometry uses
geometric precision. The illustrations are stylized game assets, not official art or
anatomical diagrams; hats and props are part of the illustrated shapes. Reference
objects are native SVG outlines in `HeightComparison.jsx`.

A new game avoids all seven characters from the most recent completed game,
including after reloading the browser. If a smaller custom catalog leaves fewer
than seven fresh characters, selection falls back to the full catalog. Each run
still contains seven distinct characters and seven distinct objects. No additional
browser storage or changes to saved records are needed.

The final generation prompt was:

> Create ONE production game sprite atlas, a strictly aligned 4-column by 3-row grid of TWELVE recognizable full-body One Piece character silhouettes, on true transparent background. Asset for a character height comparison game. Every cell contains exactly one complete upright front-facing character, feet at the bottom of its cell, generous transparent separation, no touching cells. All characters are individually normalized to fill about 80 percent of their OWN cell height, regardless of canonical height. Flat single-color white filled silhouettes, crisp continuous external contours; no faces, no textures, no shadows, no gradients, no scenery, NO TEXT and no labels, no grid lines. Make each shape readable from iconic headwear, hair, proportions and clothing alone. Strict reading order: row 1 col 1 Monkey D. Luffy before timeskip, straw hat red vest shorts sandals; row 1 col 2 Tony Tony Chopper hybrid form, reindeer antlers and large pink hat small body; row 1 col 3 Nico Robin before timeskip, cowboy hat straight long hair fitted top flared skirt and boots; row 1 col 4 Brook before timeskip, tall thin skeleton suit afro top hat and cane. Row 2 col 1 Buggy before timeskip, pirate bicorne hat long side hair clown pirate clothes; row 2 col 2 Crocodile, broad fur-collared long coat and curved left hook; row 2 col 3 Enel human form, headwrap long earlobes bare torso loose pants and circular drums behind shoulders; row 2 col 4 Donquixote Doflamingo human form, huge feathered coat narrow long legs pointed shoes. Row 3 col 1 Marshall D. Teach Blackbeard human form, broad round belly bandana shaggy hair open pirate coat; row 3 col 2 Edward Newgate Whitebeard human form, huge muscular torso crescent moustache captain coat draped over shoulders and long upright bisento; row 3 col 3 Bartholomew Kuma human form, bear-ear hat huge rounded upper body long coat and small straight legs; row 3 col 4 Gecko Moria human form, pointy horn-like hair very long neck enormous round belly pointed coat and tiny legs. Keep all props within cell. Visual art only, no UI. Output wide rectangular atlas with equal size cells.

## Saved games

Browser storage uses `onepiece:height-guesser:v1`, independently of Age Guesser
and Fruit Guesser. Only completed games are saved. Leaving or reloading an
unfinished run discards it without counting it. Each completed answer stores
the character, form/era, actual height, object, guess and points. Repeated
submissions and stale answer callbacks cannot add another answer.

The latest 50 games are retained, together with lifetime games played, total
score, best score, perfect games, and exact guesses. Saved records are validated
and points recalculated on load. Invalid aggregates are rebuilt from valid
history. Blocked storage still allows playing and displays a save warning.
Earlier records with guesses in the original 20–900 cm range retain their
original scores and remain readable after saving again. New guesses are limited
to 50–700 cm.

## Layout and checks

Active gameplay uses the available dynamic viewport height with a flexible
comparison stage and reserved controls. The shared site navbar stays visible
during active rounds. The footer returns on the intro, results and records
screens; active rounds also have a Menu control.
Phone landscape places controls alongside the comparison. Reduced motion is
respected and slider/submit/next controls are keyboard accessible.
The preview sits alongside the title, explanation and buttons on desktop and
below them on mobile, with no forced viewport-height blank space below the menu.
The mobile preview is shorter to leave room for the rules.

```powershell
node --test tests/heightGuesser.test.mjs tests/heightGuesserHistory.test.mjs
npx eslint src/lib/heightGuesser.js src/lib/heightGuesserHistory.js src/pages/games/HeightGuesser.jsx src/pages/games/HeightGuesserRecords.jsx src/pages/games/HeightComparison.jsx src/pages/games/HeightRanks.jsx
npm run build
node --test tests/builtPageUrls.test.mjs
```

Earlier browser checks covered a seven-round run, keyboard and button resizing, locked
submitted guesses, the answer overlay, results, history after reload, and
320 × 568, 390 × 844 and 844 × 390 gameplay layouts.
The expanded pool also has a visual review of all 33 new silhouettes, two
consecutive completed games with 14 distinct characters across the new atlases,
and a reload preserving both original and expanded-catalog records. Coverage
tests require all 45 confirmed-height profiles to remain playable.
The menu, range and score-tier refinements are covered by the build and unit
checks; browser verification of these latest changes was blocked by the
computer-use automatic approval review usage limit.
