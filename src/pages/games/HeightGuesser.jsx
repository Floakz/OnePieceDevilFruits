import { useEffect, useRef, useState } from 'react';
import Header from '../../Components/header/Header.jsx';
import Footer from '../../Components/footer/footer.jsx';
import Seo from '../../Components/Seo.jsx';
import characters from '../../data/heightGuesserCharacters.json';
import { HEIGHT_GUESSER_PAGE, HEIGHT_GUESSER_ROUNDS, HEIGHT_INITIAL_GUESS, HEIGHT_MAX_GUESS, HEIGHT_MAX_POINTS, HEIGHT_MIN_GUESS, HEIGHT_OBJECTS, HEIGHT_SCORE_TIERS, getHeightScoreTier } from '../../lib/heightGuesser.js';
import { answerHeightQuestion, discardHeightRun, getHeightStats, loadHeightProgress, nextHeightQuestion, saveHeightProgress, startHeightRun } from '../../lib/heightGuesserHistory.js';
import HeightComparison from './HeightComparison.jsx';
import HeightGuesserRecords, { HeightResults } from './HeightGuesserRecords.jsx';
import HeightRanks, { HeightRankBadge } from './HeightRanks.jsx';
import styles from './HeightGuesser.module.css';

const artwork = new Map(characters.map(character => [character.slug, character]));
const objects = new Map(HEIGHT_OBJECTS.map(object => [object.id, object]));
const maxScore = HEIGHT_GUESSER_ROUNDS * HEIGHT_MAX_POINTS;

function HeightIntro({ progress, onStart, onRecords }) {
    const heading = useRef(null);
    const stats = getHeightStats(progress);
    useEffect(() => { heading.current?.focus({ preventScroll: true }); }, []);
    return <section className={styles.hero} aria-labelledby="height-intro-title">
        <div className={styles.heroCopy}>
            <h1 id="height-intro-title" ref={heading} tabIndex={-1}>Height <span>Guesser</span></h1>
            <p className={styles.intro}>Guess the heights of {HEIGHT_GUESSER_ROUNDS} characters.</p>
            <div className={styles.howTo}>
                <p>Compare the character with the object, then drag the slider to set their height.</p>
                <p>You get <strong>one guess per character</strong>. Closer guesses earn more points, up to <strong>{HEIGHT_MAX_POINTS.toLocaleString()} per guess</strong>.</p>
            </div>
            <div className={styles.actions}><button type="button" className={styles.primaryButton} onClick={onStart}>Play</button>
                <button type="button" className={styles.secondaryButton} onClick={onRecords}>Records</button></div>
            {stats.played > 0 && <div className={styles.introStats}><p>Best: <strong>{stats.bestScore.toLocaleString()} / {maxScore.toLocaleString()}</strong></p><HeightRankBadge score={stats.bestScore} /></div>}
        </div>
        <div className={styles.previewPanel}>
            <div className={styles.preview} aria-hidden="true"><HeightComparison character={characters[0]} object={objects.get('door')} guess={HEIGHT_INITIAL_GUESS} preview /></div>
            <div className={styles.scoreLegend} role="group" aria-label="Points per guess">{HEIGHT_SCORE_TIERS.map(tier => <div key={tier.id} className={styles[`${tier.id}Score`]}>
                <strong>{tier.label}</strong><span>{tier.minPoints.toLocaleString()}–{tier.maxPoints.toLocaleString()} pts</span>
            </div>)}</div>
        </div>
        <details className={styles.introRanks}><summary>Ranks</summary><HeightRanks /></details>
    </section>;
}

function HeightRound({ run, question, revealed, complete, onAnswer, onNext, onResults }) {
    const [guess, setGuess] = useState(HEIGHT_INITIAL_GUESS);
    const heading = useRef(null);
    const answer = revealed ? run.answers.at(-1) : null;
    const tier = answer ? getHeightScoreTier(answer.points) : null;
    const character = artwork.get(question.slug);
    useEffect(() => { heading.current?.focus({ preventScroll: true }); }, [revealed]);
    const changeGuess = change => setGuess(value => Math.min(HEIGHT_MAX_GUESS, Math.max(HEIGHT_MIN_GUESS, value + change)));
    return <>
        <div className={`${styles.questionHeading} ${revealed ? `${styles.roundReveal} ${styles[`${tier.id}Score`]}` : ''}`} aria-live="polite" aria-atomic="true">
            {revealed ? <><h1 ref={heading} tabIndex={-1}><span>+{answer.points.toLocaleString()}</span><small> points</small><span className={styles.scoreBadge}>{tier.label}</span></h1>
                <p><span>Guess: {answer.guess} cm <i>·</i> Height: <b>{question.height} cm</b></span></p></>
                : <h1 ref={heading} tabIndex={-1}>How tall is <span>{question.name}</span>?</h1>}
        </div>
        <HeightComparison character={character} object={objects.get(question.objectId)} guess={answer?.guess ?? guess} actual={revealed ? question.height : null} />
        <form className={styles.guessControls} onSubmit={event => { event.preventDefault(); if (!revealed) onAnswer(guess); }}>
            <div className={styles.sliderHeading}><label htmlFor="height-estimate">Height</label><output htmlFor="height-estimate">{answer?.guess ?? guess}<small> cm</small></output></div>
            <div className={styles.sliderRow}><button type="button" className={styles.stepButton} disabled={revealed || guess === HEIGHT_MIN_GUESS} onClick={() => changeGuess(-10)} aria-label="Decrease height by 10 centimeters">−</button>
                <input id="height-estimate" type="range" min={HEIGHT_MIN_GUESS} max={HEIGHT_MAX_GUESS} step="1" value={answer?.guess ?? guess} disabled={revealed}
                    aria-valuetext={`${answer?.guess ?? guess} centimeters`} onChange={event => setGuess(Number(event.target.value))} />
                <button type="button" className={styles.stepButton} disabled={revealed || guess === HEIGHT_MAX_GUESS} onClick={() => changeGuess(10)} aria-label="Increase height by 10 centimeters">+</button></div>
            <div className={styles.sliderEnds}><span>{HEIGHT_MIN_GUESS} cm</span><span>{HEIGHT_MAX_GUESS} cm</span></div>
            <div className={styles.guessActions}>
                {revealed ? <button type="button" className={styles.primaryButton} onClick={complete ? onResults : onNext}>{complete ? 'Results' : 'Next'} →</button>
                    : <button type="submit" className={styles.primaryButton}>Submit</button>}
            </div>
        </form>
    </>;
}

function HeightGame({ run, onAnswer, onNext, onMenu, onResults }) {
    const complete = run.outcome === 'completed';
    const revealed = complete || run.awaitingNext;
    const question = revealed ? run.answers.at(-1) : run.questions[run.answers.length];
    const roundNumber = revealed ? run.answers.length : run.answers.length + 1;
    return <section className={styles.game} aria-label="Height Guesser game">
        <div className={styles.progressPanel}>
            <div><p className={styles.eyebrow}>Height Guesser</p><p className={styles.progressCaption}>{roundNumber} / {run.rounds}</p></div>
            <div className={styles.roundPips} aria-label={`${run.answers.length} of ${run.rounds} guesses submitted`}>{Array.from({ length: run.rounds }, (_, index) => <i key={index} className={index < run.answers.length ? styles.filledPip : index === run.answers.length ? styles.activePip : ''} />)}</div>
            <div className={styles.totalScore} aria-label={`Total: ${run.score} points`}><strong>{run.score.toLocaleString()}<span> pts</span></strong></div>
            <button type="button" className={styles.secondaryButton} onClick={onMenu}>Menu</button>
        </div>
        <HeightRound key={`${run.id}-${question.slug}`} run={run} question={question} revealed={revealed} complete={complete}
            onAnswer={guess => onAnswer(run.answers.length, guess)} onNext={onNext} onResults={onResults} />
    </section>;
}

export default function HeightGuesser() {
    const [progress, setProgress] = useState(loadHeightProgress);
    const [storageAvailable, setStorageAvailable] = useState(true);
    const [view, setView] = useState('intro');
    const [runId, setRunId] = useState(null);
    const [startError, setStartError] = useState(false);
    const activeRun = progress.currentRun?.id === runId ? progress.currentRun : progress.recentRuns.find(run => run.id === runId);
    const playing = view === 'game' && Boolean(activeRun);
    const { version, recentRuns, totals } = progress;
    useEffect(() => { setStorageAvailable(saveHeightProgress({ version, recentRuns, totals })); }, [version, recentRuns, totals]);
    function startGame() {
        const next = startHeightRun(progress, characters);
        if (next === progress) { setStartError(true); return; }
        setStartError(false);
        setProgress(next);
        setRunId(next.currentRun.id);
        setView('game');
        window.scrollTo({ top: 0, behavior: 'instant' });
    }
    function showMenu() {
        setProgress(previous => discardHeightRun(previous));
        setRunId(null);
        setView('intro');
    }
    function showResults() { setView('results'); window.scrollTo({ top: 0, behavior: 'instant' }); }
    return <>
        <Seo title={HEIGHT_GUESSER_PAGE.title} description={HEIGHT_GUESSER_PAGE.description} canonical={HEIGHT_GUESSER_PAGE.url} />
        <div className={playing ? styles.gameScreen : undefined}>
            <div className={styles.headerFrame}><Header headerShown={false} compact /></div>
            <main className={`${styles.page} ${playing ? styles.playingPage : ''}`}>
                {!storageAvailable && <p className={styles.storageWarning} role="status">Records can’t be saved in this browser.</p>}
                {startError && <p className={styles.storageWarning} role="alert">There aren’t enough characters with known heights to start a full game.</p>}
                {view === 'game' && activeRun ? <HeightGame run={activeRun}
                    onAnswer={(index, guess) => setProgress(previous => answerHeightQuestion(previous, index, guess))}
                    onNext={() => setProgress(previous => nextHeightQuestion(previous))} onMenu={showMenu} onResults={showResults} />
                    : view === 'results' && activeRun ? <HeightResults run={activeRun} onNewGame={startGame} onRecords={() => setView('records')} onMenu={showMenu} />
                        : view === 'records' ? <HeightGuesserRecords progress={progress} onBack={showMenu} onNewGame={startGame} />
                            : <HeightIntro progress={progress} onStart={startGame} onRecords={() => setView('records')} />}
            </main>
        </div>
        {!playing && <Footer />}
    </>;
}
