export const POLL_ENABLED = true;

export const POLL_YEAR = 2026;
export const POLL_RESULTS_PREVIEW_PATH = '/8b209412-e664-439c-8a2c-44986432c757';
export const POLL_OPEN_AT = '2026-11-03T00:00:00.000Z';
export const POLL_CLOSE_AT = '2027-01-02T00:00:00.000Z';
export const POLL_TOP_N = 25;
export const POLL_ELIGIBLE_FRUIT_POLICY = 'all-catalog-fruits';
export const POLL_PROMPT_SEEN_KEY = `community-poll-${POLL_YEAR}-prompt-seen`;

export const POLL_TYPES = ['Paramecia', 'Zoan', 'Logia'];

export function getPollState(now = Date.now()) {
    const opensAt = Date.parse(POLL_OPEN_AT);
    const closesAt = Date.parse(POLL_CLOSE_AT);
    if (now < opensAt) return 'upcoming';
    if (now >= closesAt) return 'closed';
    return 'open';
}

export function getPollTypeCategory(type = '') {
    if (type.includes('Paramecia')) return 'Paramecia';
    if (type.includes('Zoan')) return 'Zoan';
    if (type === 'Logia') return 'Logia';
    return null;
}

export function getEligibleFruits(fruits) {
    if (POLL_ELIGIBLE_FRUIT_POLICY === 'all-catalog-fruits') return fruits;
    if (POLL_ELIGIBLE_FRUIT_POLICY === 'canon-only') return fruits.filter(fruit => fruit.isCanon === true);
    throw new Error(`Unknown poll fruit eligibility policy: ${POLL_ELIGIBLE_FRUIT_POLICY}`);
}

export function readPollPromptSeen() {
    if (typeof window === 'undefined') return false;
    try {
        return window.localStorage.getItem(POLL_PROMPT_SEEN_KEY) === 'true';
    } catch (error) {
        console.warn('Could not read the poll prompt status from local storage:', error);
        return false;
    }
}

export function setPollPromptSeen() {
    if (typeof window === 'undefined') return;
    try {
        window.localStorage.setItem(POLL_PROMPT_SEEN_KEY, 'true');
    } catch (error) {
        console.warn('Could not save the poll prompt status in local storage:', error);
    }
}
