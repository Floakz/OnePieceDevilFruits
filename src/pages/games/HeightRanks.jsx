import { HEIGHT_MAX_SCORE, HEIGHT_RANKS, getHeightRank } from '../../lib/heightGuesser.js';
import styles from './HeightGuesser.module.css';

export function HeightRankEmblem({ score }) {
    const rank = getHeightRank(score);
    return <span className={styles.rankEmblem} aria-hidden="true"><svg viewBox="0 0 48 48" fill="none">
        <circle cx="24" cy="24" r="17" /><circle cx="24" cy="24" r="10" /><circle cx="24" cy="24" r="3" />
        <path d="M24 2v12m0 20v12M2 24h12m20 0h12" />
    </svg><b>{HEIGHT_RANKS.indexOf(rank) + 1}</b></span>;
}

export function HeightRankBadge({ score }) {
    return <span className={styles.rankBadge}><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="7" /><circle cx="12" cy="12" r="2" /><path d="M12 1v5m0 12v5M1 12h5m12 0h5" /></svg>{getHeightRank(score).name}</span>;
}

export default function HeightRanks({ score = null }) {
    const currentRank = score === null ? null : getHeightRank(score);
    const nextRank = currentRank ? HEIGHT_RANKS[HEIGHT_RANKS.indexOf(currentRank) + 1] : null;
    return <section className={styles.rankGuide} aria-label="Spotter rank ladder">
        <div className={styles.recentHeading}><h2>Ranks</h2></div>
        {currentRank && <div className={styles.rankProgress}>
            <label htmlFor="height-rank-progress">{(score / HEIGHT_MAX_SCORE * 100).toFixed(1)}%</label>
            <progress id="height-rank-progress" value={score} max={HEIGHT_MAX_SCORE} />
            <p>{nextRank ? <><strong>{(nextRank.minScore - score).toLocaleString()} pts</strong> to {nextRank.name}</> : 'Highest rank'}</p>
        </div>}
        <ol className={styles.rankLadder}>{[...HEIGHT_RANKS].reverse().map((rank, index) => <li key={rank.id}
            className={rank.id === currentRank?.id ? styles.currentRank : score !== null && score >= rank.minScore ? styles.reachedRank : ''}
            aria-current={rank.id === currentRank?.id ? 'true' : undefined}>
            <span className={styles.rankLevel}>{HEIGHT_RANKS.length - index}</span>
            <strong>{rank.name}{rank.id === currentRank?.id && <small>Your rank</small>}</strong>
            <span className={styles.rankThreshold}>{rank.minScore.toLocaleString()}<small> points</small></span>
        </li>)}</ol>
    </section>;
}
