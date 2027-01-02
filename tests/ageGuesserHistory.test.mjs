import test from 'node:test';
import assert from 'node:assert/strict';
import { AGE_GUESSER_GOAL, correctAgeSide } from '../src/lib/ageGuesser.js';
import { AGE_GUESSER_STORAGE_KEY, AGE_RECENT_RUN_LIMIT, answerAgeQuestion, discardAgeRun, emptyAgeProgress, getAgeStats,
    loadAgeProgress, nextAgeQuestion, parseAgeProgress, saveAgeProgress, startAgeRun } from '../src/lib/ageGuesserHistory.js';

const catalog = Array.from({ length: 44 }, (_, index) => ({ slug: `character-${index}`, name: `Character ${index}`, ages: { before: 15 + index, after: 17 + index } }));
const start = (progress = emptyAgeProgress(), id = 'run-1', now = 1000) => startAgeRun(progress, catalog, { id, now, random: () => 0 });
function answer(progress, correct = true, now = 2000) {
    const run = progress.currentRun;
    const side = correctAgeSide(run.questions[run.answers.length]);
    return answerAgeQuestion(progress, run.answers.length, correct ? side : side === 'left' ? 'right' : 'left', { now });
}
function win(progress) {
    for (let index = 0; index < AGE_GUESSER_GOAL; index++) progress = nextAgeQuestion(answer(progress));
    return progress;
}

test('ten consecutive answers end the game exactly once with no eleventh question', () => {
    let progress = start();
    assert.equal(progress.currentRun.goal, 10);
    assert.equal(progress.currentRun.questions.length, 10);
    for (let index = 0; index < 9; index++) progress = nextAgeQuestion(answer(progress));
    assert.equal(progress.currentRun.score, 9);
    assert.equal(getAgeStats(progress).played, 0);
    progress = answer(progress);
    assert.equal(progress.currentRun, null);
    assert.equal(progress.recentRuns[0].score, 10);
    assert.equal(progress.recentRuns[0].outcome, 'won');
    assert.equal(progress.recentRuns[0].answers.length, 10);
    assert.equal(Object.hasOwn(progress.recentRuns[0], 'questions'), false);
    assert.equal(answerAgeQuestion(progress, 10, 'left'), progress);
    assert.equal(nextAgeQuestion(progress), progress);
    assert.equal(getAgeStats(progress).wins, 1);
});

test('the first mistake ends a run and records the correct streak without counting the mistake', () => {
    let progress = start();
    for (let index = 0; index < 4; index++) progress = nextAgeQuestion(answer(progress));
    progress = answer(progress, false);
    assert.equal(progress.currentRun, null);
    assert.equal(progress.recentRuns[0].score, 4);
    assert.equal(progress.recentRuns[0].answers.length, 5);
    assert.equal(progress.recentRuns[0].outcome, 'lost');
    assert.deepEqual(getAgeStats(progress), { played: 1, wins: 0, losses: 1, bestScore: 4, bestGoal: 10, averageScore: '4.0', winRate: 0, winStreak: 0, bestWinStreak: 0 });
    assert.equal(answer(start(), false).recentRuns[0].score, 0);
});

test('answers wait for Next and reject double clicks, stale question indexes and invalid choices', () => {
    const initial = start();
    const progress = answer(initial);
    assert.equal(progress.currentRun.awaitingNext, true);
    assert.equal(answerAgeQuestion(progress, 1, 'left'), progress);
    assert.equal(answerAgeQuestion(progress, 0, 'right'), progress);
    const next = nextAgeQuestion(progress);
    assert.equal(next.currentRun.awaitingNext, false);
    assert.equal(nextAgeQuestion(next), next);
    assert.equal(answerAgeQuestion(next, 0, 'left'), next);
    assert.equal(answerAgeQuestion(next, 1, 'invalid'), next);
    assert.equal(initial.currentRun.answers.length, 0);
});

test('completed stats combine wins and losses and keep the best answer and perfect-game streaks', () => {
    let progress = win(start());
    progress = win(start(progress, 'run-2'));
    progress = answer(start(progress, 'run-3'), false);
    assert.deepEqual(getAgeStats(progress), { played: 3, wins: 2, losses: 1, bestScore: 10, bestGoal: 10, averageScore: '6.7', winRate: 67, winStreak: 0, bestWinStreak: 2 });
    assert.deepEqual(parseAgeProgress(JSON.stringify(progress)), progress);
});

test('leaving or reloading an unfinished run does not count it as a completed game', () => {
    const baseline = win(start());
    const playing = answer(start(baseline, 'run-2'));
    const discarded = discardAgeRun(playing);
    assert.equal(discarded.currentRun, null);
    assert.deepEqual(discarded.recentRuns, baseline.recentRuns);
    assert.deepEqual(getAgeStats(discarded), getAgeStats(baseline));
    const restored = parseAgeProgress(JSON.stringify(playing));
    assert.equal(restored.currentRun, null);
    assert.deepEqual(restored.recentRuns, baseline.recentRuns);
    assert.equal(startAgeRun(playing, []).currentRun.id, playing.currentRun.id);
});

test('local storage saves completed snapshots, including each period, and survives blocked storage', () => {
    const values = new Map();
    const storage = { getItem: key => values.get(key), setItem: (key, value) => values.set(key, value) };
    const completed = win(start());
    const playing = answer(start(completed, 'run-2'));
    assert.equal(saveAgeProgress(playing, storage), true);
    const saved = JSON.parse(values.get(AGE_GUESSER_STORAGE_KEY));
    assert.equal(Object.hasOwn(saved, 'currentRun'), false);
    assert.equal(saved.recentRuns[0].answers[0].left.period, 'before');
    assert.equal(saved.recentRuns[0].answers[0].left.age, playing.recentRuns[0].answers[0].left.age);
    assert.deepEqual(loadAgeProgress(storage), completed);
    const blocked = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } };
    assert.deepEqual(loadAgeProgress(blocked), emptyAgeProgress());
    assert.equal(saveAgeProgress(completed, blocked), false);
});

test('history retains fifty games while lifetime totals survive trimming and reload', () => {
    let progress = emptyAgeProgress();
    for (let index = 0; index < 60; index++) progress = answer(start(progress, `run-${index}`, 1000 + index), false, 2000 + index);
    assert.equal(progress.recentRuns.length, AGE_RECENT_RUN_LIMIT);
    assert.equal(progress.recentRuns[0].id, 'run-59');
    assert.equal(progress.recentRuns.at(-1).id, 'run-10');
    assert.equal(getAgeStats(parseAgeProgress(JSON.stringify(progress))).played, 60);
});

test('malformed saves, impossible scores and repeated characters are rejected; invalid totals recover from history', () => {
    for (const raw of [null, '', '{bad', '{}', 'null', '{"version":2,"recentRuns":[]}']) assert.deepEqual(parseAgeProgress(raw), emptyAgeProgress());
    const baseline = win(start());
    const invalidTotals = { ...baseline, totals: { played: -1 } };
    assert.deepEqual(getAgeStats(parseAgeProgress(JSON.stringify(invalidTotals))), getAgeStats(baseline));
    for (const mutate of [
        run => { run.score = 11; },
        run => { run.answers[1].left.slug = run.answers[0].left.slug; },
        run => { run.answers[0].left.period = 'toString'; },
        run => { run.answers[0].left.age = -1; },
        run => { run.answers[0].chosen = 'invalid'; },
        run => { run.answers[0].right.age = run.answers[0].left.age; },
        run => { run.finishedAt = run.startedAt - 1; },
    ]) {
        const copy = structuredClone(baseline);
        mutate(copy.recentRuns[0]);
        assert.equal(parseAgeProgress(JSON.stringify(copy)).recentRuns.length, 0);
    }
    const duplicated = { ...baseline, recentRuns: [...baseline.recentRuns, ...baseline.recentRuns] };
    assert.equal(parseAgeProgress(JSON.stringify(duplicated)).recentRuns.length, 1);
});

test('earlier twenty-answer games and lifetime totals survive alongside new ten-answer games', () => {
    function legacyRun(id, score, outcome, finishedAt) {
        const answers = Array.from({ length: score + Number(outcome === 'lost') }, (_, index) => {
            const [left, right] = catalog.slice(index * 2, index * 2 + 2).map(character => ({ slug: character.slug, name: character.name, period: 'before', age: character.ages.before }));
            return { left, right, prompt: 'older', chosen: outcome === 'lost' && index === score ? 'left' : 'right' };
        });
        return { id, goal: 20, answers, score, outcome, startedAt: 1000, updatedAt: finishedAt, finishedAt };
    }
    const oldWon = legacyRun('old-won', 20, 'won', 2000);
    const oldLost = legacyRun('old-lost', 15, 'lost', 3000);
    const legacy = { version: 1, recentRuns: [oldLost, oldWon], totals: { played: 2, wins: 1, totalScore: 35, bestScore: 20, winStreak: 0, bestWinStreak: 1 } };
    const restored = parseAgeProgress(JSON.stringify(legacy));
    assert.deepEqual(restored.recentRuns, legacy.recentRuns);
    assert.deepEqual(restored.totals, legacy.totals);
    assert.equal(getAgeStats(restored).bestGoal, 20);
    const next = win(start(restored, 'new-ten-answer-game', 4000));
    assert.equal(next.recentRuns[0].goal, 10);
    assert.equal(next.recentRuns[0].score, 10);
    assert.equal(next.recentRuns[1].goal, 20);
    assert.equal(next.totals.played, 3);
    assert.equal(next.totals.wins, 2);
    assert.equal(next.totals.totalScore, 45);
    assert.deepEqual(parseAgeProgress(JSON.stringify(next)), next);
    const onlyLost = { version: 1, recentRuns: [oldLost], totals: { played: 1, wins: 0, totalScore: 15, bestScore: 15, winStreak: 0, bestWinStreak: 0 } };
    assert.deepEqual(parseAgeProgress(JSON.stringify(onlyLost)).totals, onlyLost.totals);
});
