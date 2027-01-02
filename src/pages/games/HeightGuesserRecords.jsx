import { useEffect, useRef } from 'react';
import { HEIGHT_GUESSER_ROUNDS, HEIGHT_MAX_POINTS, getHeightRank, getHeightScoreTier, heightDisplayLabel, heightErrorPercent } from '../../lib/heightGuesser.js';
import { HEIGHT_RECENT_RUN_LIMIT, getHeightStats } from '../../lib/heightGuesserHistory.js';
import HeightRanks, { HeightRankBadge, HeightRankEmblem } from './HeightRanks.jsx';
import styles from './HeightGuesser.module.css';

const formatDate = value => new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(value);
const maxScore = HEIGHT_GUESSER_ROUNDS * HEIGHT_MAX_POINTS;

function RoundResults({ answers }) {
    return <ol className={styles.roundResults}>{answers.map((answer, index) => {
        const tier = getHeightScoreTier(answer.points);
        return <li key={answer.slug}>
            <span className={styles.roundNumber}>{index + 1}</span>
            <div><strong>{answer.name}</strong>{heightDisplayLabel(answer.label) && <small>{heightDisplayLabel(answer.label)}</small>}<p>You: {answer.guess} cm <span>·</span> Actual: {answer.height} cm <span>·</span> {heightErrorPercent(answer.guess, answer.height).toFixed(1)}% off</p></div>
            <b className={styles[`${tier.id}Score`]}>{answer.points}<small> pts</small><span className={styles.historyScoreTier}>{tier.label}</span></b>
        </li>;
    })}</ol>;
}

export function HeightResults({ run, onNewGame, onRecords, onMenu }) {
    const heading = useRef(null);
    const rank = getHeightRank(run.score);
    useEffect(() => { heading.current?.focus({ preventScroll: true }); }, []);
    return <section className={styles.recordsPanel} aria-labelledby="height-results-title">
        <div className={styles.resultHero}>
            <HeightRankEmblem score={run.score} />
            <h1 id="height-results-title" tabIndex={-1} ref={heading}>{rank.name}</h1>
            <p className={styles.finalScore}>{run.score.toLocaleString()}<small> / {maxScore.toLocaleString()}</small></p>
            <div className={styles.actions}><button type="button" className={styles.primaryButton} onClick={onNewGame}>Play again ↻</button>
                <button type="button" className={styles.secondaryButton} onClick={onRecords}>Records</button>
                <button type="button" className={styles.secondaryButton} onClick={onMenu}>Menu</button></div>
        </div>
        <HeightRanks score={run.score} />
        <h2 className={styles.recentHeading}>Guesses</h2><RoundResults answers={run.answers} />
    </section>;
}

export default function HeightGuesserRecords({ progress, onBack, onNewGame }) {
    const heading = useRef(null);
    const stats = getHeightStats(progress);
    useEffect(() => { heading.current?.focus({ preventScroll: true }); }, []);
    return <section className={styles.recordsPanel} aria-labelledby="height-records-title">
        <div className={styles.recordsHeader}><div><p className={styles.eyebrow}>Height Guesser</p><h1 id="height-records-title" ref={heading} tabIndex={-1}>Records</h1></div>
            <button type="button" className={styles.secondaryButton} onClick={onBack}>← Back</button></div>
        <dl className={styles.statsGrid} aria-label="Lifetime Height Guesser statistics">
            <div><dt>Games played</dt><dd>{stats.played}</dd></div>
            <div><dt>Personal best</dt><dd>{stats.bestScore.toLocaleString()}<small>/{maxScore.toLocaleString()}</small></dd></div>
            <div><dt>Average score</dt><dd>{stats.averageScore === null ? '—' : stats.averageScore.toLocaleString()}</dd></div>
            <div><dt>Exact guesses</dt><dd>{stats.perfectGuesses}</dd></div>
        </dl>
        <div className={styles.bestRankSummary}>{stats.played > 0 && <><span>Best rank</span><HeightRankBadge score={stats.bestScore} /></>}<p className={styles.muted}>{stats.perfectGames} perfect {stats.perfectGames === 1 ? 'game' : 'games'}</p></div>
        <div className={styles.recentHeading}><h2>Recent games</h2><span>{progress.recentRuns.length} saved</span></div>
        {progress.recentRuns.length ? <div className={styles.runList}>{progress.recentRuns.map(run => <details className={styles.runCard} key={run.id}>
            <summary><span className={styles.historyMeta}><time dateTime={new Date(run.finishedAt).toISOString()}>{formatDate(run.finishedAt)}</time><HeightRankBadge score={run.score} /></span><strong>{run.score.toLocaleString()}<small> / {maxScore.toLocaleString()}</small></strong><span aria-hidden="true">⌄</span></summary>
            <RoundResults answers={run.answers} />
        </details>)}</div> : <p className={styles.emptyState}>No games yet.</p>}
        <p className={styles.recordsNote}>Saved on this device · Last {HEIGHT_RECENT_RUN_LIMIT} games</p>
        <button type="button" className={styles.primaryButton} onClick={onNewGame}>Play</button>
    </section>;
}
