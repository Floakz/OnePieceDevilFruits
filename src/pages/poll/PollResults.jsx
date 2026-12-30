import { Link } from 'react-router-dom';
import Seo from '../../Components/Seo.jsx';
import FruitImage from '../../Components/FruitImage.jsx';
import { POLL_RESULTS_2026 } from '../../data/pollResults2026.js';
import { POLL_CLOSE_AT, POLL_OPEN_AT, POLL_RESULTS_PREVIEW_PATH, POLL_YEAR } from '../../lib/pollConfig.js';
import { slugify } from '../../lib/slugify.js';
import PollLayout from './PollLayout.jsx';
import styles from './PollResults.module.css';

const numberFormat = new Intl.NumberFormat('en-US');
const dateOptions = { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' };
const openDate = new Intl.DateTimeFormat('en-US', dateOptions).format(new Date(POLL_OPEN_AT));
const closeDate = new Intl.DateTimeFormat('en-US', dateOptions).format(new Date(Date.parse(POLL_CLOSE_AT) - 1));
const podiumFruits = POLL_RESULTS_2026.ranking.slice(0, 3);
const rankedFruits = POLL_RESULTS_2026.ranking.slice(3);

function fruitUrl(name) {
    return `/fruit/${slugify(name)}/`;
}

function ordinal(rank) {
    if (rank % 100 >= 11 && rank % 100 <= 13) return `${rank}TH`;
    const suffix = rank % 10 === 1 ? 'ST' : rank % 10 === 2 ? 'ND' : rank % 10 === 3 ? 'RD' : 'TH';
    return `${rank}${suffix}`;
}

function PodiumCard({ fruit, rank }) {
    return (
        <article className={`${styles.podiumCard} ${rank === 1 ? styles.firstPlace : ''}`}>
            <FruitImage fruit={fruit} kind="character" className={styles.podiumBackground} alt="" aria-hidden="true" />
            <svg className={`${styles.podiumStar} ${styles[`podiumStar${rank}`]}`} viewBox="0 0 64 64" aria-hidden="true">
                <path d="M32 0C37 21 43 27 64 32C43 37 37 43 32 64C27 43 21 37 0 32C21 27 27 21 32 0Z" />
            </svg>
            <div className={styles.podiumVisuals}>
                <span className={styles.podiumRank}>{ordinal(rank)}</span>
                <span className={styles.podiumFruitFrame}>
                    <FruitImage fruit={fruit} className={styles.podiumFruit} alt="" />
                </span>
                <strong className={styles.podiumPoints}>{numberFormat.format(fruit.points)} PTS</strong>
            </div>
            <Link to={fruitUrl(fruit.name)} className={styles.podiumLink} aria-label={`View ${fruit.name}`}>
                <svg className={styles.externalIcon} viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M14 3h7v7M21 3l-9 9" />
                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                </svg>
            </Link>
            <h2>{fruit.name}</h2>
            <p>{fruit.user}</p>
        </article>
    );
}

function RankingRow({ fruit, rank }) {
    return (
        <li className={styles.rankingRow} value={rank}>
            <FruitImage fruit={fruit} kind="character" className={styles.rowBackground} alt="" aria-hidden="true" loading="lazy" />
            <FruitImage fruit={fruit} className={styles.rowFruit} alt="" loading="lazy" />
            <span className={styles.rowRank}>{ordinal(rank)}</span>
            <div className={styles.rowDetails}>
                <strong>{fruit.name}</strong>
                <span>{fruit.user}</span>
            </div>
            <Link to={fruitUrl(fruit.name)} className={styles.rowLink} aria-label={`View ${fruit.name}`}>
                <svg className={styles.rowLinkIcon} viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M14 3h7v7M21 3l-9 9" />
                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                </svg>
            </Link>
            <strong className={styles.rowPoints}>{numberFormat.format(fruit.points)} PTS</strong>
        </li>
    );
}

function ConclusionCard({ highlight, variant = '' }) {
    const emphasis = Array.isArray(highlight.emphasis)
        ? highlight.emphasis
        : highlight.emphasis ? [highlight.emphasis] : [];
    const textParts = [];
    let textOffset = 0;
    emphasis.forEach(value => {
        const emphasisIndex = highlight.text.indexOf(value, textOffset);
        if (emphasisIndex < 0) return;
        textParts.push({ text: highlight.text.slice(textOffset, emphasisIndex) });
        textParts.push({ text: value, emphasized: true });
        textOffset = emphasisIndex + value.length;
    });
    if (textParts.length > 0) textParts.push({ text: highlight.text.slice(textOffset) });

    return (
        <article className={`${styles.conclusionCard} ${styles[`conclusion${variant}`]} ${highlight.layout ? styles[`conclusion${highlight.layout[0].toUpperCase()}${highlight.layout.slice(1)}`] : ''}`}>
            {highlight.backgroundImages?.length > 0 && (
                <div className={styles.conclusionBackground} aria-hidden="true">
                    {highlight.backgroundImages.map((id, imageIndex) => (
                        <FruitImage
                            key={`${id}-${imageIndex}`}
                            fruit={{ id }}
                            kind="character"
                            className={`${styles.conclusionBackdrop} ${styles[`conclusionBackdrop${imageIndex + 1}`]}`}
                            loading="lazy"
                            alt=""
                        />
                    ))}
                </div>
            )}
            <div className={`${styles.conclusionCopy} ${highlight.accentTitle ? styles.accentTitle : ''}`}>
                <h3>{highlight.title}</h3>
                <p>
                    {textParts.length === 0 ? highlight.text : textParts.map((part, index) => (
                        part.emphasized ? <span key={index}>{part.text}</span> : part.text
                    ))}
                </p>
            </div>
            {highlight.images.length > 0 && (
                <div className={styles.conclusionArt} aria-hidden="true">
                    {highlight.images.map((id, imageIndex) => (
                        <FruitImage
                            key={`${id}-${imageIndex}`}
                            fruit={{ id }}
                            className={`${styles.conclusionImage} ${styles[`conclusionImage${imageIndex + 1}`]}`}
                            loading="lazy"
                            alt=""
                        />
                    ))}
                </div>
            )}
        </article>
    );
}

export default function PollResults() {
    return (
        <>
            <Seo
                title={`Community Poll ${POLL_YEAR} Results | One Piece Devil Fruits`}
                description={`See the top 25 Devil Fruits from the ${POLL_YEAR} community poll.`}
                canonical={`https://onepiecedevilfruits.com${POLL_RESULTS_PREVIEW_PATH}/`}
                noindex
            />
            <PollLayout>
                <div className={styles.resultsPage}>
                    <header className={styles.hero}>
                        <h1>DEVIL FRUITS<br />COMMUNITY POLL<br /><span>{POLL_YEAR}</span></h1>
                        <a className={styles.downArrow} href="#results" aria-label="Jump to the results">↓</a>
                        <div className={styles.intro} id="results">
                            <p className={styles.introDescription}>
                                Our end-of-year community poll ran from {openDate}, to {closeDate}.<br />
                                Each participant could vote for their three favorite Devil Fruits, ranked in order of preference.
                            </p>
                            <p className={styles.scoringLead}>Points were awarded based on the following system:</p>
                            <p className={styles.scoring}>
                                <span className={styles.scoringItem}><span>1st choice:</span> 3 points</span>
                                <span className={styles.scoringDivider}>|</span>
                                <span className={styles.scoringItem}><span>2nd choice:</span> 2 points</span>
                                <span className={styles.scoringDivider}>|</span>
                                <span className={styles.scoringItem}><span>3rd choice:</span> 1 point</span>
                            </p>
                            <strong>Here are the results!</strong>
                        </div>
                    </header>

                    <section className={styles.ranking} aria-label="Top 25 Devil Fruits">
                        <div className={styles.podium}>
                            {[podiumFruits[1], podiumFruits[0], podiumFruits[2]].map(fruit => (
                                <PodiumCard key={fruit.id} fruit={fruit} rank={POLL_RESULTS_2026.ranking.indexOf(fruit) + 1} />
                            ))}
                        </div>
                        <ol className={styles.rankingList} start={4}>
                            {rankedFruits.map((fruit, index) => (
                                <RankingRow key={fruit.id} fruit={fruit} rank={index + 4} />
                            ))}
                        </ol>
                    </section>

                    <section className={styles.conclusions} aria-labelledby="conclusions-heading">
                        <h2 id="conclusions-heading">SOME INTERESTING<br /><span>CONCLUSIONS</span></h2>
                        <div className={styles.conclusionGrid}>
                            <div className={styles.conclusionTopRow}>
                                <ConclusionCard highlight={POLL_RESULTS_2026.highlights[0]} variant="TopFruit" />
                                <ConclusionCard highlight={POLL_RESULTS_2026.highlights[1]} variant="TopText" />
                            </div>
                            {POLL_RESULTS_2026.highlights.slice(2).map(highlight => (
                                <ConclusionCard key={highlight.title} highlight={highlight} />
                            ))}
                        </div>
                    </section>

                    <section className={styles.typeDistribution} aria-labelledby="type-heading">
                        <h2 id="type-heading">TYPE<br /><span>DISTRIBUTION</span></h2>
                        <table>
                            <thead>
                                <tr>
                                    <th scope="col">TYPE</th>
                                    <th scope="col">POINTS</th>
                                    <th scope="col">SHARE OF POINTS</th>
                                </tr>
                            </thead>
                            <tbody>
                                {POLL_RESULTS_2026.types.map(type => (
                                    <tr key={type.name}>
                                        <th scope="row">{type.name.toUpperCase()}</th>
                                        <td>{numberFormat.format(type.points)}</td>
                                        <td>{type.pointShare.toFixed(1)}%</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </section>

                    <section className={styles.thankYou} aria-labelledby="thank-you-heading">
                        <div className={styles.fruitCluster} aria-hidden="true">
                            <span className={styles.fruitRing} />
                            {podiumFruits.map((fruit, index) => (
                                <FruitImage
                                    key={fruit.id}
                                    fruit={fruit}
                                    className={`${styles.thankYouFruit} ${styles[`thankYouFruit${index + 1}`]}`}
                                    alt=""
                                />
                            ))}
                        </div>
                        <h2 id="thank-you-heading">thank you</h2>
                        <p>A huge thank you to everyone who took the time to vote and participate in our end-of-year community poll!</p>
                        <p>It&apos;s always exciting to see which Devil Fruits are loved most by the community.</p>
                        <p>Here&apos;s to another great year of One Piece, new adventures, and discoveries.</p>
                        <strong>See you on the Grand Line!</strong>
                    </section>
                </div>
            </PollLayout>
        </>
    );
}
