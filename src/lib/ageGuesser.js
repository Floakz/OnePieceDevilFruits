export const AGE_GUESSER_GOAL = 10;
export const AGE_GUESSER_PAGE = {
    path: '/age-guesser',
    url: 'https://onepiecedevilfruits.com/age-guesser/',
    title: 'Age Guesser — One Piece Character Age Game',
    description: `Who is older or younger? Compare One Piece characters before and after the timeskip, build a streak of ${AGE_GUESSER_GOAL} correct answers, and track your best games.`,
};
export const AGE_PERIODS = { before: 'Before timeskip', after: 'After timeskip' };

const validAge = age => Number.isSafeInteger(age) && age > 0 && age <= 10000;

export function getAgeGuesserCatalog(profiles, ages) {
    const seen = new Set();
    return profiles.flatMap(profile => {
        if (!profile.slug || !profile.name || seen.has(profile.slug)) return [];
        seen.add(profile.slug);
        const periods = Object.keys(AGE_PERIODS).filter(period => validAge(ages[profile.slug]?.[period]));
        return periods.length ? [{ slug: profile.slug, name: profile.name, portrait: profile.portrait,
            ages: Object.fromEntries(periods.map(period => [period, ages[profile.slug][period]])) }] : [];
    });
}

const randomIndex = (length, random) => Math.min(length - 1, Math.max(0, Math.floor(random() * length)));

function shuffle(items, random) {
    const copy = [...items];
    for (let index = copy.length - 1; index > 0; index--) {
        const other = randomIndex(index + 1, random);
        [copy[index], copy[other]] = [copy[other], copy[index]];
    }
    return copy;
}

function pairCapacity(cards) {
    const counts = new Map();
    for (const card of cards) counts.set(card.age, (counts.get(card.age) || 0) + 1);
    return Math.min(Math.floor(cards.length / 2), cards.length - Math.max(0, ...counts.values()));
}

export function createAgeQuestions(catalog, { random = Math.random, limit = AGE_GUESSER_GOAL } = {}) {
    if (!Number.isInteger(limit) || limit < 1 || limit > AGE_GUESSER_GOAL) return [];
    // Pick each character's period independently, then pair distinct ages without reusing characters.
    let remaining = catalog.map(character => {
        const periods = Object.keys(character.ages);
        const period = periods[randomIndex(periods.length, random)];
        return { slug: character.slug, name: character.name, period, age: character.ages[period] };
    });
    if (pairCapacity(remaining) < limit) return [];
    const questions = [];
    while (questions.length < limit) {
        remaining = shuffle(remaining, random);
        let pair;
        for (let left = 0; left < remaining.length && !pair; left++) {
            for (let right = left + 1; right < remaining.length; right++) {
                if (remaining[left].age === remaining[right].age) continue;
                const rest = remaining.filter((_, index) => index !== left && index !== right);
                // Preserve enough unequal-age pairs to finish the entire run.
                if (pairCapacity(rest) < limit - questions.length - 1) continue;
                pair = { left: remaining[left], right: remaining[right], prompt: random() < 0.5 ? 'older' : 'younger' };
                remaining = rest;
                break;
            }
        }
        if (!pair) return [];
        questions.push(pair);
    }
    return questions;
}

export function correctAgeSide(question) {
    if (!question || !['older', 'younger'].includes(question.prompt) || !validAge(question.left?.age)
        || !validAge(question.right?.age) || question.left.age === question.right.age) return null;
    return (question.prompt === 'older' ? question.left.age > question.right.age : question.left.age < question.right.age) ? 'left' : 'right';
}
