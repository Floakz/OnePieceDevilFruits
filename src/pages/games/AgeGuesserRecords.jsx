import { useEffect, useRef } from 'react';
import { AGE_PERIODS, correctAgeSide } from '../../lib/ageGuesser.js';
import { AGE_RECENT_RUN_LIMIT, getAgeStats } from '../../lib/ageGuesserHistory.js';
import styles from './AgeGuesser.module.css';

const formatDate = value => new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(value);

export default function AgeGuesserRecords({ progress, onBack, onNewGame }) {
    const heading = useRef(null);
    const stats = getAgeStats(progress);
    useEffect(() => { heading.current?.focus({ preventScroll: true }); }, []);
    return <section className={styles.recordsPanel} aria-labelledby="age-records-title">
        <div className={styles.recordsHeader}>
            <div><p className={styles.eyebrow}>Age Guesser</p><h1 id="age-records-title" ref={heading} tabIndex={-1}>Records</h1></div>
            <button type="button" className={styles.secondaryButton} onClick={onBack}>← Back</button>
        </div>
        <dl className={styles.statsGrid} aria-label="Lifetime Age Guesser statistics">
            <div><dt>Games played</dt><dd>{stats.played}</dd></div>
            <div><dt>Best answer streak</dt><dd>{stats.bestScore}<small>/{stats.bestGoal}</small></dd></div>
            <div><dt>Average score</dt><dd>{stats.averageScore || '—'}</dd></div>
            <div><dt>Perfect games</dt><dd>{stats.wins}</dd></div>
        </dl>
        <p className={styles.statsSummary}>{stats.winRate}% perfect games <span>·</span> Best perfect-game streak: {stats.bestWinStreak}</p>
        <div className={styles.recentHeading}><h2>Recent games</h2><span>{progress.recentRuns.length} saved</span></div>
        {progress.recentRuns.length ? <div className={styles.runList}>
            {progress.recentRuns.map(run => <details className={styles.runCard} key={run.id}>
                <summary>
                    <span className={`${styles.outcomeBadge} ${run.outcome === 'won' ? styles.perfectBadge : ''}`}>{run.outcome === 'won' ? 'Perfect' : 'Ended'}</span>
                    <time dateTime={new Date(run.finishedAt).toISOString()}>{formatDate(run.finishedAt)}</time>
                    <strong>{run.score}<small>/{run.goal}</small></strong>
                    <span className={styles.expandRun} aria-hidden="true">⌄</span>
                </summary>
                <div className={styles.runDetails}>
                    <ol>{run.answers.map((answer, index) => {
                        const correct = correctAgeSide(answer);
                        const hit = answer.chosen === correct;
                        return <li key={index}>
                            <span className={styles.roundPrompt}>Who is {answer.prompt}? <b className={hit ? styles.correctText : styles.incorrectText}>{hit ? '✓ Correct' : '× Incorrect'}</b></span>
                            <div className={styles.historyPair}>{['left', 'right'].map(side => <span key={side}>
                                <strong>{answer[side].name}</strong><small>{AGE_PERIODS[answer[side].period]}</small><span>{answer[side].age} years old</span>
                            </span>)}</div>
                            <p>You chose {answer[answer.chosen].name}.{!hit && ` Correct answer: ${answer[correct].name}.`}</p>
                        </li>;
                    })}</ol>
                </div>
            </details>)}
        </div> : <p className={styles.noSavedGames}>No games yet.</p>}
        <p className={styles.recordsNote}>Saved on this device · Last {AGE_RECENT_RUN_LIMIT} games</p>
        <div className={styles.recordsFooter}><button type="button" className={styles.primaryButton} onClick={onNewGame}>Play</button></div>
    </section>;
}
