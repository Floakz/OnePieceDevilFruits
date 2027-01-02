import { HEIGHT_GUESSER_ROUNDS, HEIGHT_MAX_POINTS, HEIGHT_OBJECTS, createHeightQuestions, scoreHeightGuess, validHeight, validHeightGuess } from './heightGuesser.js';

export const HEIGHT_GUESSER_STORAGE_KEY = 'onepiece:height-guesser:v1';
export const HEIGHT_RECENT_RUN_LIMIT = 50;
const maxScore = HEIGHT_GUESSER_ROUNDS * HEIGHT_MAX_POINTS;
const objectIds = new Set(HEIGHT_OBJECTS.map(object => object.id));
const validTime = value => Number.isSafeInteger(value) && value > 0 && value < 8640000000000000;
const validText = (value, limit) => typeof value === 'string' && value.trim().length > 0 && value.length <= limit;

export function emptyHeightProgress() {
    return { version: 1, currentRun: null, recentRuns: [], totals: { played: 0, totalScore: 0, bestScore: 0, perfectGames: 0, perfectGuesses: 0 } };
}

function completedTotals(totals, run) {
    return { played: totals.played + 1, totalScore: totals.totalScore + run.score, bestScore: Math.max(totals.bestScore, run.score),
        perfectGames: totals.perfectGames + Number(run.score === maxScore),
        perfectGuesses: totals.perfectGuesses + run.answers.filter(answer => answer.guess === answer.height).length };
}

function validateCompletedRun(run) {
    if (!run || !validText(run.id, 200) || run.rounds !== HEIGHT_GUESSER_ROUNDS || run.outcome !== 'completed'
        || !Array.isArray(run.answers) || run.answers.length !== HEIGHT_GUESSER_ROUNDS
        || !validTime(run.startedAt) || !validTime(run.updatedAt) || !validTime(run.finishedAt)
        || run.updatedAt < run.startedAt || run.finishedAt < run.updatedAt) return null;
    const seen = new Set();
    const answers = [];
    for (const answer of run.answers) {
        if (!validText(answer?.slug, 200) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(answer.slug) || seen.has(answer.slug)
            || !validText(answer.name, 300) || !validText(answer.label, 100) || !objectIds.has(answer.objectId)
            || !validHeight(answer.height) || !validHeight(answer.guess) || answer.points !== scoreHeightGuess(answer.guess, answer.height)) return null;
        seen.add(answer.slug);
        const { slug, name, label, height, objectId, guess, points } = answer;
        answers.push({ slug, name, label, height, objectId, guess, points });
    }
    const score = answers.reduce((sum, answer) => sum + answer.points, 0);
    if (run.score !== score) return null;
    return { id: run.id, rounds: run.rounds, outcome: 'completed', answers, score,
        startedAt: run.startedAt, updatedAt: run.updatedAt, finishedAt: run.finishedAt };
}

export function parseHeightProgress(raw) {
    const empty = emptyHeightProgress();
    try {
        const parsed = JSON.parse(raw);
        if (parsed?.version !== 1 || !Array.isArray(parsed.recentRuns)) return empty;
        const seen = new Set();
        const recentRuns = parsed.recentRuns.map(validateCompletedRun).filter(run => {
            if (!run || seen.has(run.id)) return false;
            seen.add(run.id);
            return true;
        }).sort((a, b) => b.finishedAt - a.finishedAt).slice(0, HEIGHT_RECENT_RUN_LIMIT);
        const recovered = [...recentRuns].reverse().reduce(completedTotals, empty.totals);
        const totals = parsed.totals;
        const validTotals = totals && Object.keys(empty.totals).every(key => Number.isSafeInteger(totals[key]) && totals[key] >= recovered[key])
            && totals.totalScore <= totals.played * maxScore && totals.bestScore <= maxScore && totals.totalScore >= totals.bestScore
            && totals.perfectGames <= totals.played && totals.perfectGuesses <= totals.played * HEIGHT_GUESSER_ROUNDS
            && totals.perfectGuesses >= totals.perfectGames * HEIGHT_GUESSER_ROUNDS
            && totals.totalScore >= totals.perfectGuesses * HEIGHT_MAX_POINTS
            && (totals.perfectGames ? totals.bestScore === maxScore : totals.bestScore < maxScore);
        return { version: 1, currentRun: null, recentRuns,
            totals: validTotals ? Object.fromEntries(Object.keys(empty.totals).map(key => [key, totals[key]])) : recovered };
    } catch { return empty; }
}

export function loadHeightProgress(storage) {
    try { return parseHeightProgress((storage || globalThis.localStorage)?.getItem(HEIGHT_GUESSER_STORAGE_KEY)); }
    catch { return emptyHeightProgress(); }
}

export function saveHeightProgress(progress, storage) {
    try {
        const destination = storage || globalThis.localStorage;
        if (!destination) return false;
        const { version, recentRuns, totals } = progress;
        destination.setItem(HEIGHT_GUESSER_STORAGE_KEY, JSON.stringify({ version, recentRuns, totals }));
        return true;
    } catch { return false; }
}

export function startHeightRun(progress, characters, { now = Date.now(), id, random } = {}) {
    const avoidSlugs = progress.recentRuns[0]?.answers.map(answer => answer.slug) || [];
    const questions = createHeightQuestions(characters, { random, avoidSlugs });
    if (questions.length !== HEIGHT_GUESSER_ROUNDS) return progress;
    const runId = id || (typeof globalThis.crypto?.randomUUID === 'function' ? globalThis.crypto.randomUUID() : `${now}-${Math.random()}`);
    return { ...progress, currentRun: { id: runId, rounds: HEIGHT_GUESSER_ROUNDS, outcome: 'playing', questions, answers: [],
        score: 0, awaitingNext: false, startedAt: now, updatedAt: now, finishedAt: null } };
}

export function answerHeightQuestion(progress, questionIndex, guess, { now = Date.now() } = {}) {
    const run = progress.currentRun;
    if (!run || run.outcome !== 'playing' || run.awaitingNext || run.answers.length !== questionIndex || !validHeightGuess(guess)) return progress;
    const question = run.questions[questionIndex];
    if (!question) return progress;
    const points = scoreHeightGuess(guess, question.height);
    const answers = [...run.answers, { ...question, guess, points }];
    const score = run.score + points;
    const updatedAt = Math.max(run.updatedAt, now);
    if (answers.length < run.rounds) return { ...progress, currentRun: { ...run, answers, score, awaitingNext: true, updatedAt } };
    const completed = { id: run.id, rounds: run.rounds, outcome: 'completed', answers, score, startedAt: run.startedAt, updatedAt, finishedAt: updatedAt };
    return { ...progress, currentRun: null, recentRuns: [completed, ...progress.recentRuns].slice(0, HEIGHT_RECENT_RUN_LIMIT),
        totals: completedTotals(progress.totals, completed) };
}

export function nextHeightQuestion(progress) {
    const run = progress.currentRun;
    return run?.outcome === 'playing' && run.awaitingNext ? { ...progress, currentRun: { ...run, awaitingNext: false } } : progress;
}

export function discardHeightRun(progress) {
    return progress.currentRun ? { ...progress, currentRun: null } : progress;
}

export function getHeightStats(progress) {
    const { played, totalScore, bestScore, perfectGames, perfectGuesses } = progress.totals;
    return { played, bestScore, perfectGames, perfectGuesses, averageScore: played ? Math.round(totalScore / played) : null };
}
