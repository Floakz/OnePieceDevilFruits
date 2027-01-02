import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { scoreHeightGuess } from '../src/lib/heightGuesser.js';
import { HEIGHT_GUESSER_STORAGE_KEY, HEIGHT_RECENT_RUN_LIMIT, answerHeightQuestion, discardHeightRun, emptyHeightProgress, getHeightStats, loadHeightProgress, nextHeightQuestion, parseHeightProgress, saveHeightProgress, startHeightRun } from '../src/lib/heightGuesserHistory.js';

const characters = JSON.parse(readFileSync(new URL('../src/data/heightGuesserCharacters.json', import.meta.url)));
const start = (progress = emptyHeightProgress(), id = 'run-1', now = 1000) => startHeightRun(progress, characters, { id, now, random: () => 0 });
function finish(progress, perfect = true, now = 2000) {
    for (let index = 0; index < 7; index++) {
        const question = progress.currentRun.questions[index];
        progress = nextHeightQuestion(answerHeightQuestion(progress, index, perfect ? question.height : 200, { now }));
    }
    return progress;
}

test('one submission per character, seven submissions per run, and a single completed record', () => {
    let progress = start();
    for (let index = 0; index < 7; index++) {
        const before = progress;
        const question = before.currentRun.questions[index];
        progress = answerHeightQuestion(before, index, question.height, { now: 2000 });
        assert.equal(progress.currentRun?.score ?? progress.recentRuns[0].score, (index + 1) * 1000);
        assert.equal(answerHeightQuestion(progress, index, question.height), progress);
        assert.equal(answerHeightQuestion(progress, index + 1, 200), progress);
        if (index < 6) {
            assert.equal(progress.currentRun.awaitingNext, true);
            assert.equal(progress.recentRuns.length, 0);
            progress = nextHeightQuestion(progress);
            assert.equal(progress.currentRun.awaitingNext, false);
            assert.equal(answerHeightQuestion(progress, index, question.height), progress);
        }
    }
    assert.equal(progress.currentRun, null);
    assert.equal(progress.recentRuns.length, 1);
    assert.equal(progress.recentRuns[0].answers.length, 7);
    assert.equal(progress.recentRuns[0].score, 7000);
    assert.equal(Object.hasOwn(progress.recentRuns[0], 'questions'), false);
    assert.equal(nextHeightQuestion(progress), progress);
    assert.deepEqual(getHeightStats(progress), { played: 1, bestScore: 7000, averageScore: 7000, perfectGames: 1, perfectGuesses: 7 });
    assert.deepEqual(parseHeightProgress(JSON.stringify(progress)), progress);
});

test('imperfect games still reach seven rounds and scores sum exactly', () => {
    const progress = finish(start(), false);
    const run = progress.recentRuns[0];
    assert.equal(run.answers.length, 7);
    assert.ok(run.score < 7000);
    assert.equal(run.score, run.answers.reduce((sum, answer) => sum + answer.points, 0));
    assert.equal(progress.totals.played, 1);
    assert.equal(progress.totals.perfectGames, 0);
    assert.deepEqual(parseHeightProgress(JSON.stringify(progress)), progress);
});

test('replays and reloads avoid characters from the most recent completed game', () => {
    const completed = finish(start());
    const previousSlugs = new Set(completed.recentRuns[0].answers.map(answer => answer.slug));
    for (const progress of [completed, parseHeightProgress(JSON.stringify(completed))]) {
        const replay = start(progress, 'replay');
        assert.equal(replay.currentRun.questions.length, 7);
        assert.ok(replay.currentRun.questions.every(question => !previousSlugs.has(question.slug)));
        assert.deepEqual(replay.recentRuns, completed.recentRuns);
        assert.deepEqual(replay.totals, completed.totals);
    }
});

test('saved games using retired large objects still load with their original scores', () => {
    const completed = finish(start());
    for (const objectId of ['boat', 'house', 'bus', 'traffic-light', 'palm-tree', 'lighthouse']) {
        const legacy = structuredClone(completed);
        legacy.recentRuns[0].answers[0].objectId = objectId;
        assert.deepEqual(parseHeightProgress(JSON.stringify(legacy)), legacy);
    }
});

test('invalid answers and insufficient catalogs cannot change progress', () => {
    const progress = start();
    for (const guess of [NaN, Infinity, 19, 20, 49, 701, 900, 901, 200.5, '200', null]) assert.equal(answerHeightQuestion(progress, 0, guess), progress);
    for (const guess of [50, 700]) assert.equal(answerHeightQuestion(progress, 0, guess).currentRun.answers[0].guess, guess);
    assert.equal(answerHeightQuestion(progress, -1, 200), progress);
    assert.equal(answerHeightQuestion(progress, 1, 200), progress);
    assert.equal(startHeightRun(progress, []), progress);
    assert.equal(nextHeightQuestion(progress), progress);
});

test('old guesses outside the new slider range retain their scores through reload and save', () => {
    for (const guess of [20, 900]) {
        const legacy = finish(start());
        const run = legacy.recentRuns[0];
        run.answers[0].guess = guess;
        run.answers[0].points = scoreHeightGuess(guess, run.answers[0].height);
        run.score = run.answers.reduce((sum, answer) => sum + answer.points, 0);
        legacy.totals = {};
        const loaded = parseHeightProgress(JSON.stringify(legacy));
        assert.deepEqual(loaded.recentRuns, legacy.recentRuns);
        assert.equal(loaded.totals.totalScore, run.score);
        assert.equal(loaded.totals.bestScore, run.score);
        const values = new Map();
        const storage = { getItem: key => values.get(key), setItem: (key, value) => values.set(key, value) };
        assert.equal(saveHeightProgress(loaded, storage), true);
        assert.deepEqual(loadHeightProgress(storage), loaded);
    }
});

test('local storage is isolated, stores completed games only and survives blocked access', () => {
    const completed = finish(start());
    const playing = answerHeightQuestion(start(completed, 'run-2'), 0, 200);
    const values = new Map([['onepiece:age-guesser:v1', 'age save'], ['onepiece:fruit-guesser:v1', 'fruit save']]);
    const storage = { getItem: key => values.get(key), setItem: (key, value) => values.set(key, value) };
    assert.equal(saveHeightProgress(playing, storage), true);
    assert.equal(Object.hasOwn(JSON.parse(values.get(HEIGHT_GUESSER_STORAGE_KEY)), 'currentRun'), false);
    assert.deepEqual(loadHeightProgress(storage), completed);
    assert.deepEqual(discardHeightRun(playing), completed);
    assert.equal(values.get('onepiece:age-guesser:v1'), 'age save');
    assert.equal(values.get('onepiece:fruit-guesser:v1'), 'fruit save');
    const blocked = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } };
    assert.deepEqual(loadHeightProgress(blocked), emptyHeightProgress());
    assert.equal(saveHeightProgress(completed, blocked), false);
});

test('fifty recent games are retained while lifetime totals survive reload', () => {
    let progress = emptyHeightProgress();
    for (let index = 0; index < 60; index++) progress = finish(start(progress, `run-${index}`, 1000 + index), index % 2 === 0, 2000 + index);
    assert.equal(progress.recentRuns.length, HEIGHT_RECENT_RUN_LIMIT);
    assert.equal(progress.recentRuns[0].id, 'run-59');
    assert.equal(progress.recentRuns.at(-1).id, 'run-10');
    assert.equal(progress.totals.played, 60);
    assert.equal(progress.totals.perfectGames, 30);
    assert.deepEqual(parseHeightProgress(JSON.stringify(progress)), progress);
});

test('malformed saves, repeated characters and altered scores are rejected', () => {
    for (const raw of [null, '', 'null', '{}', '{bad', '{"version":2,"recentRuns":[]}']) assert.deepEqual(parseHeightProgress(raw), emptyHeightProgress());
    const baseline = finish(start());
    for (const mutate of [
        run => { run.score--; },
        run => { run.answers[0].points--; },
        run => { run.answers[0].guess = 901; },
        run => { run.answers[1].slug = run.answers[0].slug; },
        run => { run.answers[0].objectId = 'unknown'; },
        run => { run.answers.pop(); },
        run => { run.finishedAt = run.startedAt - 1; },
    ]) {
        const copy = structuredClone(baseline);
        mutate(copy.recentRuns[0]);
        assert.equal(parseHeightProgress(JSON.stringify(copy)).recentRuns.length, 0);
    }
    const recovered = parseHeightProgress(JSON.stringify({ ...baseline, totals: { played: -1 } }));
    assert.deepEqual(recovered, baseline);
    assert.equal(parseHeightProgress(JSON.stringify({ ...baseline, recentRuns: [...baseline.recentRuns, ...baseline.recentRuns] })).recentRuns.length, 1);
});
