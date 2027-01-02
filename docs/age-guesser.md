# Age Guesser

`/age-guesser/` compares characters using independently randomized before/after
timeskip ages. Each question asks who is older or younger. A run ends on the
first mistake or after 10 correct answers. Both characters refresh after each
answer, and no character repeats within a run. Equal-age pairs are excluded.
The period stays visible on each card; numeric ages are revealed after answering.

`src/data/ageGuesserAges.json` contains explicit numeric ages for 43 existing
character profiles. Values were curated from the `Statistics.Age` fields in the
saved `.character-research.local` and `.thriller-bark-research.local` exports,
matched by each profile's research URL. The character's existing profile retains
the source reference. Research exports are local, unpublished files and are not
needed to build or play the game.

Use the main pre-timeskip era, not childhood flashbacks: Luffy is 17/19 and Brook
is 88/90, including his years as a skeleton. Absalom's post-timeskip age is his
known age at death (36). Missing ages remain absent; do not infer an age or add
two years automatically. A character with only one confirmed period can still
play using that period. Characters who died before the timeskip must not receive
a post-timeskip entry. Neither portraits nor biography publication are changed.

The page combines the small age table with the existing compact character index;
it does not load the full biographies. `src/lib/ageGuesser.js` builds a complete
10-question deck before play, preserving enough unequal-age pairs for the full
run. `src/lib/ageGuesserHistory.js` handles scoring, duplicate-answer protection,
and browser storage under `onepiece:age-guesser:v1`, separate from Fruit Guesser.

As in Fruit Guesser, unfinished games are discarded when leaving or reloading.
Completed records retain both characters, their period and age, the question,
and the chosen answer. The latest 50 completed games are kept, along with lifetime
games played, perfect games, total score, best answer streak, and perfect-game
streaks. Blocked storage does not prevent playing.

The goal was reduced from 20 to 10. Saved 20-answer games retain their original
goal and results, and lifetime totals include both generations. A historical
best above 10 is displayed against the former 20-answer goal. All new runs use
the 10-answer goal.

## Screen layout

The menu centers Play and Records, with short explanatory paragraphs between the
title and buttons covering the timeskip labels and the ten-answer goal. The
preview sits beside this group on desktop and below it on mobile. It does not
reserve a full viewport of empty space below its content.

Games must work on desktop web and mobile. During play (including the final
answer), Age Guesser uses a dynamic viewport-height grid. The shared site navbar
stays visible during rounds, and the game has its own Menu control. Portraits shrink
within the cards while period labels, names, ages, and touch controls retain
their space. A large gold OLDER or YOUNGER prompt remains visible before and
after answering. It is centered over the full character pair, with feedback and
Next in a separate centered row below it. There is space
reserved for win/loss controls. There is no bottom feedback panel, countdown
copy, or repeated card instruction. The footer returns on the menu and records
screens. Keyboard focus must not scroll between answers.

Small landscape screens retain the centered prompt above the pair and put each
portrait beside its card metadata to conserve height. Mobile safe-area insets
are respected. Keep these constraints
when adding or changing games; do not rely on desktop-only fixed portrait sizes.
Portrait phones leave at least 24 px below the character frames, increasing
with the bottom safe-area inset.

A perfect run shows You won! beside the prompt and plays one brief decorative
confetti burst. The requested older/younger prompt stays visible. The celebration stays
inside the game, does not intercept clicks, and adds no layout height. Reduced
motion disables the confetti while retaining the win text.

Checks:

```powershell
node --test tests/ageGuesser.test.mjs tests/ageGuesserHistory.test.mjs
npm run build
```

The latest menu and mobile-spacing refinements were checked with the build and
unit tests. Browser verification was blocked by the computer-use automatic
approval review usage limit.
