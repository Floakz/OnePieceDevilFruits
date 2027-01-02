export const HEIGHT_GUESSER_ROUNDS = 7;
export const HEIGHT_MAX_POINTS = 1000;
export const HEIGHT_MIN_GUESS = 50;
export const HEIGHT_MAX_GUESS = 700;
export const HEIGHT_INITIAL_GUESS = 150;
export const HEIGHT_MAX_SCORE = HEIGHT_GUESSER_ROUNDS * HEIGHT_MAX_POINTS;
export const HEIGHT_ATLAS = { path: '/images/games/height-guesser/characters.png', width: 1448, height: 1086 };
export const HEIGHT_ATLASES = {
    base: HEIGHT_ATLAS,
    expanded1: { path: '/images/games/height-guesser/characters-2.png', width: 1448, height: 1086 },
    expanded2: { path: '/images/games/height-guesser/characters-3.png', width: 1448, height: 1086 },
    expanded3: { path: '/images/games/height-guesser/characters-4.png', width: 1448, height: 1086 },
};
export const HEIGHT_GUESSER_PAGE = {
    path: '/height-guesser',
    url: 'https://onepiecedevilfruits.com/height-guesser/',
    title: 'Height Guesser — One Piece Character Height Game',
    description: 'How tall are One Piece characters? Resize their silhouettes against everyday objects, make one guess per character, and score across seven rounds.',
};

// These are fixed game references, not claims about every real-world example.
export const HEIGHT_OBJECTS = [
    { id: 'box', name: 'Wooden crate', height: 100, aspect: 1 },
    { id: 'door', name: 'Door', height: 200, aspect: 0.46 },
    { id: 'car', name: 'Car', height: 150, aspect: 1.2 },
    { id: 'lamp', name: 'Street lamp', height: 300, aspect: 0.4 },
    { id: 'boat', name: 'Sailboat', height: 400, aspect: 1.25, retired: true },
    { id: 'house', name: 'House', height: 600, aspect: 1.25, retired: true },
    { id: 'bus', name: 'Double-decker bus', height: 440, aspect: 0.6, retired: true },
    { id: 'container', name: 'Shipping container', height: 260, aspect: 0.94 },
    { id: 'barrel', name: 'Barrel', height: 90, aspect: 0.7 },
    { id: 'treasure-chest', name: 'Treasure chest', height: 70, aspect: 1.3 },
    { id: 'chair', name: 'Chair', height: 90, aspect: 0.65 },
    { id: 'table', name: 'Table', height: 75, aspect: 1.6 },
    { id: 'bicycle', name: 'Bicycle', height: 110, aspect: 1.6 },
    { id: 'refrigerator', name: 'Refrigerator', height: 180, aspect: 0.5 },
    { id: 'phone-booth', name: 'Phone booth', height: 240, aspect: 0.42 },
    { id: 'traffic-light', name: 'Traffic light', height: 320, aspect: 0.34, retired: true },
    { id: 'vending-machine', name: 'Vending machine', height: 185, aspect: 0.6 },
    { id: 'palm-tree', name: 'Palm tree', height: 650, aspect: 0.85, retired: true },
    { id: 'lighthouse', name: 'Lighthouse', height: 850, aspect: 0.5, retired: true },
    { id: 'anchor', name: 'Anchor', height: 180, aspect: 0.8 },
    { id: 'rowboat', name: 'Rowboat', height: 60, aspect: 1.8 },
    { id: 'shed', name: 'Garden shed', height: 220, aspect: 0.8 },
    { id: 'motorcycle', name: 'Motorcycle', height: 110, aspect: 1.8 },
    { id: 'parking-meter', name: 'Parking meter', height: 130, aspect: 0.25 },
    { id: 'potted-palm', name: 'Potted palm', height: 120, aspect: 0.7 },
    { id: 'hydrant', name: 'Fire hydrant', height: 80, aspect: 0.65 },
];
// Keep retired object IDs valid for existing history; new games use smaller references.
export const HEIGHT_REFERENCE_OBJECTS = HEIGHT_OBJECTS.filter(object => !object.retired);

export const HEIGHT_SCORE_TIERS = [
    { id: 'gold', label: 'Gold', minPoints: 950, maxPoints: HEIGHT_MAX_POINTS },
    { id: 'silver', label: 'Silver', minPoints: 750, maxPoints: 949 },
    { id: 'bronze', label: 'Bronze', minPoints: 500, maxPoints: 749 },
    { id: 'red', label: 'Off target', minPoints: 0, maxPoints: 499 },
];

export function getHeightScoreTier(points) {
    const score = Number.isFinite(points) ? Math.max(0, Math.min(HEIGHT_MAX_POINTS, points)) : 0;
    return HEIGHT_SCORE_TIERS.find(tier => score >= tier.minPoints);
}

export const HEIGHT_RANKS = [
    { id: 'deckhand', name: 'Daydreaming Deckhand', minScore: 0, description: 'Every great lookout starts somewhere. Time to sharpen that eye!' },
    { id: 'rookie', name: 'Rookie Lookout', minScore: 1750, description: 'You can spot the ship. Now to judge how big it really is.' },
    { id: 'scout', name: 'Sharp-Eyed Scout', minScore: 3500, description: 'You have a good eye for the crew, from tiny reindeer to towering pirates.' },
    { id: 'lookout', name: 'Seasoned Lookout', minScore: 4900, description: 'A dependable eye on the horizon. Your crew trusts your judgment.' },
    { id: 'professional', name: 'Professional Spotter', minScore: 5600, description: 'You make measuring pirates look easy. That is a trained eye.' },
    { id: 'surveyor', name: 'Grand Line Surveyor', minScore: 6300, description: 'Even the Grand Line’s strangest proportions rarely fool you.' },
    { id: 'master', name: 'Observation Master', minScore: 6860, description: 'Almost flawless. Are you secretly using Observation Haki?' },
    { id: 'legend', name: 'Legendary Spotter', minScore: HEIGHT_MAX_SCORE, description: 'Seven exact guesses. A perfect eye, worthy of a pirate legend.' },
];

export function getHeightRank(score) {
    const points = Number.isFinite(score) ? Math.max(0, Math.min(HEIGHT_MAX_SCORE, score)) : 0;
    return HEIGHT_RANKS.findLast(rank => points >= rank.minScore);
}

// Old saved games retain their original era data without showing era labels.
export const heightDisplayLabel = label => typeof label === 'string' && !/timeskip|^(?:human|base) form$/i.test(label) ? label : '';

// Original snapshots used 20–900 cm. Keep those scores and records readable.
export const validHeight = height => Number.isSafeInteger(height) && height >= 20 && height <= 900;
export const validHeightGuess = height => validHeight(height) && height >= HEIGHT_MIN_GUESS && height <= HEIGHT_MAX_GUESS;
export const heightErrorPercent = (guess, actual) => validHeight(guess) && validHeight(actual) ? Math.abs(guess - actual) / actual * 100 : null;

export function scoreHeightGuess(guess, actual) {
    const error = heightErrorPercent(guess, actual);
    return error === null ? null : Math.max(0, Math.round(HEIGHT_MAX_POINTS * (1 - error / 100)));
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

export function createHeightQuestions(characters, { random = Math.random, avoidSlugs = [] } = {}) {
    const seen = new Set();
    const available = characters.filter(character => {
        if (!character?.slug || !character.name || !character.label || !validHeightGuess(character.height) || seen.has(character.slug)) return false;
        seen.add(character.slug);
        return true;
    });
    if (available.length < HEIGHT_GUESSER_ROUNDS) return [];
    const previousCharacters = new Set(avoidSlugs);
    const freshCharacters = available.filter(character => !previousCharacters.has(character.slug));
    const pool = freshCharacters.length >= HEIGHT_GUESSER_ROUNDS ? freshCharacters : available;
    const references = shuffle(HEIGHT_REFERENCE_OBJECTS, random);
    return shuffle(pool, random).slice(0, HEIGHT_GUESSER_ROUNDS).map(({ slug, name, label, height }, index) => ({
        slug, name, label, height, objectId: references[index].id,
    }));
}
