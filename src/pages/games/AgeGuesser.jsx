import { useEffect, useRef, useState } from 'react';
import Header from '../../Components/header/Header.jsx';
import Footer from '../../Components/footer/footer.jsx';
import Seo from '../../Components/Seo.jsx';
import CharacterPortrait from '../characters/CharacterPortrait.jsx';
import characterIndex from '../../lib/characterIndex.js';
import ages from '../../data/ageGuesserAges.json';
import { AGE_GUESSER_GOAL, AGE_GUESSER_PAGE, AGE_PERIODS, correctAgeSide, getAgeGuesserCatalog } from '../../lib/ageGuesser.js';
import { answerAgeQuestion, discardAgeRun, getAgeStats, loadAgeProgress, nextAgeQuestion, saveAgeProgress, startAgeRun } from '../../lib/ageGuesserHistory.js';
import AgeGuesserRecords from './AgeGuesserRecords.jsx';
import styles from './AgeGuesser.module.css';

const catalog = getAgeGuesserCatalog(characterIndex, ages);
const portraits = new Map(catalog.map(character => [character.slug, character.portrait]));

function AgeCard({ card, prompt, onChoose, revealed = false, correct = false, chosen = false, preview = false }) {
    const content = <>
        <span className={`${styles.period} ${styles[card.period]}`}>{AGE_PERIODS[card.period]}</span>
        <div className={styles.portraitStage}>
            <CharacterPortrait profile={{ name: card.name, portrait: portraits.get(card.slug) || '/images/character-placeholder.svg' }} alt="" width="240" height="240" />
        </div>
        <span className={styles.characterName}>{card.name}</span>
        <span className={styles.ageValue}>{revealed ? <><strong>{card.age}</strong> years old</> : <strong aria-hidden="true">?</strong>}</span>
        {!preview && <span className={styles.cardAction}>{revealed ? correct ? '✓ Correct' : chosen ? '× Your choice' : '' : ''}</span>}
    </>;
    const className = `${styles.characterCard} ${revealed && correct ? styles.correctCard : ''} ${revealed && chosen && !correct ? styles.wrongCard : ''}`;
    return preview ? <div className={className}>{content}</div> : <button type="button" className={className} disabled={revealed}
        aria-label={`Choose ${card.name}, ${AGE_PERIODS[card.period]}, as ${prompt}`} onClick={onChoose}>{content}</button>;
}

function AgeIntro({ progress, onStart, onRecords }) {
    const heading = useRef(null);
    const stats = getAgeStats(progress);
    useEffect(() => { heading.current?.focus({ preventScroll: true }); }, []);
    return <section className={styles.hero} aria-labelledby="age-intro-title">
        <div className={styles.heroCopy}>
            <h1 id="age-intro-title" ref={heading} tabIndex={-1}>Age <span>Guesser</span></h1>
            <p className={styles.intro}>Pick the older or younger character.</p>
            <div className={styles.howTo}>
                <p>Check the timeskip label on each card before choosing.</p>
                <p>Get <strong>{AGE_GUESSER_GOAL} right in a row</strong> to win. Your first wrong answer ends the game.</p>
            </div>
            <div className={styles.actions}>
                <button type="button" className={styles.primaryButton} onClick={onStart}>Play</button>
                <button type="button" className={styles.secondaryButton} onClick={onRecords}>Records</button>
            </div>
            {stats.played > 0 && <p className={styles.introStats}>Best: <strong>{stats.bestScore}/{stats.bestGoal}</strong></p>}
        </div>
        <div className={styles.preview} aria-hidden="true">
            <AgeCard card={{ slug: 'monkey-d-luffy', name: 'Monkey D. Luffy', period: 'after' }} preview />
            <span className={styles.previewVs}>VS</span>
            <AgeCard card={{ slug: 'nico-robin', name: 'Nico Robin', period: 'before' }} preview />
        </div>
    </section>;
}

function WinCelebration() {
    return <div className={styles.celebration} aria-hidden="true">
        {Array.from({ length: 20 }, (_, index) => <i key={index} style={{
            '--confetti-left': `${4 + (index * 31) % 92}%`,
            '--confetti-drift': `${(index % 5 - 2) * 18}px`,
            '--confetti-delay': `${index % 6 * 60}ms`,
            '--confetti-spin': `${(index % 2 ? 1 : -1) * (240 + index * 17)}deg`,
        }} />)}
    </div>;
}

function AgeGame({ run, onAnswer, onNext, onReplay, onMenu, onRecords }) {
    const complete = run.outcome !== 'playing';
    const won = run.outcome === 'won';
    const revealed = complete || run.awaitingNext;
    const answer = revealed ? run.answers.at(-1) : null;
    const question = answer || run.questions[run.answers.length];
    const questionNumber = revealed ? run.answers.length : run.answers.length + 1;
    const correctSide = correctAgeSide(question);
    const correct = answer?.chosen === correctSide;
    const promptHeading = useRef(null);
    const feedbackHeading = useRef(null);
    useEffect(() => {
        (revealed ? feedbackHeading : promptHeading).current?.focus({ preventScroll: true });
    }, [questionNumber, revealed]);

    return <section className={`${styles.game} ${won ? styles.gameWon : ''}`} aria-label="Age comparison game">
        {won && <WinCelebration />}
        <div className={styles.progressPanel}>
            <div className={styles.gameToolbar}>
                <span className={styles.eyebrow}>Age Guesser</span>
                <strong className={styles.score} aria-label={`${run.score} of ${run.goal} correct`}>{run.score}<small> / {run.goal}</small></strong>
                <button type="button" className={styles.secondaryButton} onClick={onMenu}>Menu</button>
            </div>
        </div>
        <div className={styles.roundHeader}>
            <div className={styles.questionHeading}>
                <h1 ref={promptHeading} tabIndex={-1}><small>Who is</small><span className={styles.promptWord}>{question.prompt}?</span></h1>
            </div>
            <div className={`${styles.feedback} ${revealed ? correct ? styles.positiveFeedback : styles.negativeFeedback : styles.waitingFeedback}`}>
                <div role="status" aria-atomic="true">
                    <h2 ref={feedbackHeading} tabIndex={-1}>{revealed ? won ? 'You won!' : correct ? 'Correct' : 'Incorrect' : ''}</h2>
                    {revealed && <p className={styles.srOnly}>{`${question[correctSide].name} is ${question.prompt}: ${question[correctSide].age} versus ${question[correctSide === 'left' ? 'right' : 'left'].age} years old.`}</p>}
                </div>
                <div className={styles.actions}>
                    {complete ? <>
                        <button type="button" className={styles.primaryButton} onClick={onReplay}>Play again</button>
                        <button type="button" className={styles.secondaryButton} onClick={onRecords}>Records</button>
                    </> : <button type="button" className={styles.primaryButton} disabled={!revealed} onClick={onNext}>Next pair →</button>}
                </div>
            </div>
        </div>
        <div className={styles.matchup}>
            <AgeCard card={question.left} prompt={question.prompt} revealed={revealed} correct={correctSide === 'left'} chosen={answer?.chosen === 'left'} onChoose={() => onAnswer(run.answers.length, 'left')} />
            <span className={styles.versus} aria-hidden="true">VS</span>
            <AgeCard card={question.right} prompt={question.prompt} revealed={revealed} correct={correctSide === 'right'} chosen={answer?.chosen === 'right'} onChoose={() => onAnswer(run.answers.length, 'right')} />
        </div>
    </section>;
}

export default function AgeGuesser() {
    const [progress, setProgress] = useState(loadAgeProgress);
    const [storageAvailable, setStorageAvailable] = useState(true);
    const [view, setView] = useState('intro');
    const [runId, setRunId] = useState(null);
    const [startError, setStartError] = useState(false);
    const activeRun = progress.currentRun?.id === runId ? progress.currentRun : progress.recentRuns.find(run => run.id === runId);
    const playing = view === 'game' && Boolean(activeRun);
    const { version, recentRuns, totals } = progress;
    useEffect(() => { setStorageAvailable(saveAgeProgress({ version, recentRuns, totals })); }, [version, recentRuns, totals]);

    function startGame() {
        const next = startAgeRun(progress, catalog);
        if (next === progress) { setStartError(true); return; }
        setStartError(false);
        setProgress(next);
        setRunId(next.currentRun.id);
        setView('game');
        window.scrollTo({ top: 0, behavior: 'instant' });
    }

    function showMenu() {
        setProgress(previous => discardAgeRun(previous));
        setRunId(null);
        setView('intro');
    }

    function showNextPair() {
        setProgress(previous => nextAgeQuestion(previous));
    }

    return <>
        <Seo title={AGE_GUESSER_PAGE.title} description={AGE_GUESSER_PAGE.description} canonical={AGE_GUESSER_PAGE.url} />
        <div className={playing ? styles.gameScreen : undefined}>
        <div className={styles.headerFrame}><Header headerShown={false} compact /></div>
        <main className={`${styles.page} ${playing ? styles.playingPage : ''}`}>
            {!storageAvailable && <p className={styles.storageWarning} role="status">Records can’t be saved in this browser.</p>}
            {startError && <p className={styles.storageWarning} role="alert">There aren’t enough characters with different known ages to start a full game.</p>}
            {view === 'game' && activeRun ? <AgeGame key={activeRun.id} run={activeRun}
                onAnswer={(index, side) => setProgress(previous => answerAgeQuestion(previous, index, side))}
                onNext={showNextPair}
                onReplay={startGame} onMenu={showMenu} onRecords={() => setView('records')} />
                : view === 'records' ? <AgeGuesserRecords progress={progress} onBack={showMenu} onNewGame={startGame} />
                    : <AgeIntro progress={progress} onStart={startGame} onRecords={() => setView('records')} />}
        </main>
        </div>
        {!playing && <Footer />}
    </>;
}
