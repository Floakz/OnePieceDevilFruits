import { AGE_GUESSER_GOAL, AGE_PERIODS, correctAgeSide, createAgeQuestions } from './ageGuesser.js';

export const AGE_GUESSER_STORAGE_KEY = 'onepiece:age-guesser:v1';
export const AGE_RECENT_RUN_LIMIT = 50;
const LEGACY_GOAL = 20;

export function emptyAgeProgress() {
    return { version: 1, currentRun: null, recentRuns: [], totals: { played: 0, wins: 0, totalScore: 0, bestScore: 0, winStreak: 0, bestWinStreak: 0 } };
}

const snapshot = card => ({ slug: card.slug, name: card.name, period: card.period, age: card.age });
const validTime = value => Number.isSafeInteger(value) && value > 0 && value < 8640000000000000;
const validCard = card => card && typeof card.slug === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(card.slug)
    && card.slug.length <= 200 && typeof card.name === 'string' && card.name.trim().length > 0 && card.name.length <= 300
    && Object.hasOwn(AGE_PERIODS, card.period) && Number.isSafeInteger(card.age) && card.age > 0 && card.age <= 10000;

function validateCompletedRun(run) {
    if (!run || typeof run.id !== 'string' || !run.id || run.id.length > 200 || ![AGE_GUESSER_GOAL, LEGACY_GOAL].includes(run.goal)
        || !['won', 'lost'].includes(run.outcome) || !Array.isArray(run.answers) || !run.answers.length || run.answers.length > run.goal
        || !validTime(run.startedAt) || !validTime(run.updatedAt) || !validTime(run.finishedAt)
        || run.updatedAt < run.startedAt || run.finishedAt < run.updatedAt) return null;
    const seen = new Set();
    const answers = [];
    for (const answer of run.answers) {
        if (!validCard(answer?.left) || !validCard(answer?.right) || !['left', 'right'].includes(answer.chosen)
            || !correctAgeSide(answer) || answer.left.slug === answer.right.slug
            || seen.has(answer.left.slug) || seen.has(answer.right.slug)) return null;
        seen.add(answer.left.slug);
        seen.add(answer.right.slug);
        answers.push({ left: snapshot(answer.left), right: snapshot(answer.right), prompt: answer.prompt, chosen: answer.chosen });
    }
    if (answers.slice(0, -1).some(answer => answer.chosen !== correctAgeSide(answer))) return null;
    const lastCorrect = answers.at(-1).chosen === correctAgeSide(answers.at(-1));
    if (run.outcome === 'won' ? !lastCorrect || answers.length !== run.goal : lastCorrect) return null;
    const score = answers.length - Number(run.outcome === 'lost');
    if (run.score !== score) return null;
    return { id: run.id, goal: run.goal, answers, score, outcome: run.outcome,
        startedAt: run.startedAt, updatedAt: run.updatedAt, finishedAt: run.finishedAt };
}

function completedTotals(totals, run) {
    const wins = Number(run.outcome === 'won');
    const winStreak = wins ? totals.winStreak + 1 : 0;
    return { played: totals.played + 1, wins: totals.wins + wins, totalScore: totals.totalScore + run.score,
        bestScore: Math.max(totals.bestScore, run.score), winStreak, bestWinStreak: Math.max(totals.bestWinStreak, winStreak) };
}

export function parseAgeProgress(raw) {
    const empty = emptyAgeProgress();
    try {
        const parsed = JSON.parse(raw);
        if (parsed?.version !== 1 || !Array.isArray(parsed.recentRuns)) return empty;
        const seen = new Set();
        const recentRuns = parsed.recentRuns.map(validateCompletedRun).filter(run => {
            if (!run || seen.has(run.id)) return false;
            seen.add(run.id);
            return true;
        }).sort((a, b) => b.finishedAt - a.finishedAt).slice(0, AGE_RECENT_RUN_LIMIT);
        const totals = parsed.totals;
        const validTotals = totals && Object.keys(empty.totals).every(key => Number.isSafeInteger(totals[key]) && totals[key] >= 0)
            && totals.played >= recentRuns.length && totals.wins <= totals.played && totals.winStreak <= totals.wins
            && totals.bestWinStreak >= totals.winStreak && totals.bestWinStreak <= totals.wins
            && totals.bestScore <= LEGACY_GOAL && totals.totalScore <= totals.played * LEGACY_GOAL
            && totals.totalScore >= totals.wins * AGE_GUESSER_GOAL && totals.totalScore >= totals.bestScore
            && (totals.wins > 0 ? totals.bestScore >= AGE_GUESSER_GOAL : totals.bestScore < LEGACY_GOAL);
        return { version: 1, currentRun: null, recentRuns,
            totals: validTotals ? Object.fromEntries(Object.keys(empty.totals).map(key => [key, totals[key]]))
                : [...recentRuns].reverse().reduce(completedTotals, empty.totals) };
    } catch { return empty; }
}

export function loadAgeProgress(storage) {
    try { return parseAgeProgress((storage || globalThis.localStorage)?.getItem(AGE_GUESSER_STORAGE_KEY)); }
    catch { return emptyAgeProgress(); }
}

export function saveAgeProgress(progress, storage) {
    try {
        const destination = storage || globalThis.localStorage;
        if (!destination) return false;
        const { version, recentRuns, totals } = progress;
        destination.setItem(AGE_GUESSER_STORAGE_KEY, JSON.stringify({ version, recentRuns, totals }));
        return true;
    } catch { return false; }
}

export function startAgeRun(progress, catalog, { now = Date.now(), id, random } = {}) {
    const questions = createAgeQuestions(catalog, { random });
    if (questions.length !== AGE_GUESSER_GOAL) return progress;
    const runId = id || (typeof globalThis.crypto?.randomUUID === 'function' ? globalThis.crypto.randomUUID() : `${now}-${Math.random()}`);
    return { ...progress, currentRun: { id: runId, goal: AGE_GUESSER_GOAL, questions, answers: [], score: 0,
        awaitingNext: false, outcome: 'playing', startedAt: now, updatedAt: now, finishedAt: null } };
}

export function answerAgeQuestion(progress, questionIndex, chosen, { now = Date.now() } = {}) {
    const run = progress.currentRun;
    if (!run || run.outcome !== 'playing' || run.awaitingNext || run.answers.length !== questionIndex || !['left', 'right'].includes(chosen)) return progress;
    const question = run.questions[questionIndex];
    const correct = correctAgeSide(question);
    if (!correct) return progress;
    const answers = [...run.answers, { ...question, chosen }];
    const score = run.score + Number(chosen === correct);
    const outcome = chosen !== correct ? 'lost' : score === run.goal ? 'won' : 'playing';
    const updatedAt = Math.max(run.updatedAt, now);
    if (outcome === 'playing') return { ...progress, currentRun: { ...run, answers, score, awaitingNext: true, updatedAt } };
    const completed = { id: run.id, goal: run.goal, answers, score, outcome, startedAt: run.startedAt, updatedAt, finishedAt: updatedAt };
    return { ...progress, currentRun: null, recentRuns: [completed, ...progress.recentRuns].slice(0, AGE_RECENT_RUN_LIMIT),
        totals: completedTotals(progress.totals, completed) };
}

export function nextAgeQuestion(progress) {
    const run = progress.currentRun;
    return run?.outcome === 'playing' && run.awaitingNext ? { ...progress, currentRun: { ...run, awaitingNext: false } } : progress;
}

export function discardAgeRun(progress) {
    return progress.currentRun ? { ...progress, currentRun: null } : progress;
}

export function getAgeStats(progress) {
    const { played, wins, totalScore, bestScore, winStreak, bestWinStreak } = progress.totals;
    return { played, wins, losses: played - wins, bestScore, bestGoal: bestScore > AGE_GUESSER_GOAL ? LEGACY_GOAL : AGE_GUESSER_GOAL,
        averageScore: played ? (totalScore / played).toFixed(1) : null,
        winRate: played ? Math.round(wins / played * 100) : 0, winStreak, bestWinStreak };
}
