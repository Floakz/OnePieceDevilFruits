import { POLL_RESULTS_PATH } from './pollConfig.js';
import { LEGAL_DOCUMENTS } from './legalDocuments.js';
import { withTrailingSlash } from './siteUrls.js';

export const FOOTER_NAVIGATION = [
    ['Explore', [
        ['All Devil Fruits', '/'],
        ['Paramecia', '/paramecia'],
        ['Logia', '/logia'],
        ['Zoan', '/zoan'],
        ['Community Fruits', '/community'],
        ['Characters', '/characters'],
        ['Poll Results', POLL_RESULTS_PATH],
    ]],
    ['Games and quizzes', [
        ['Fruit Finder', '/fruit-finder'],
        ['Fruit Guesser', '/fruit-guesser'],
        ['Age Guesser', '/age-guesser'],
        ['Height Guesser', '/height-guesser'],
        ['Blind Ranking', '/blind-ranking'],
        ['Crew Wars', '/crew-wars'],
        ['Grand Run', '/grand-run'],
        ['Daily Fight', '/daily-fight'],
        ['Quizzes', '/quizzes'],
    ]],
    ['Legal', Object.values(LEGAL_DOCUMENTS).map(({ label, path }) => [label, path])],
].map(([heading, links]) => [heading, links.map(([label, path]) => [label, withTrailingSlash(path)])]);
