import { Link, useLocation, useParams } from 'react-router-dom';
import { useEffect } from 'react';
import Header from '../../../Components/header/Header.jsx';
import Seo from '../../../Components/Seo.jsx';
import Footer from '../../../Components/footer/footer.jsx';
import RatingsGuide from '../../../Components/RatingsGuide.jsx';
import communityFruits, { COMMUNITY_EDITORIAL_NOTE, COMMUNITY_PATH, communityFruitPath, findCommunityFruit, getCommunityFruitSeo } from '../../../lib/communityFruitCatalog.js';
import { siteUrl } from '../../../lib/siteUrls.js';
import CommunityFruitArtwork from './CommunityFruitArtwork.jsx';
import fruitStyles from '../expanded/expandedFruit.module.css';
import styles from './CommunityFruits.module.css';

function DetailList({ items }) {
    return <ul className={styles.detailList}>{items.map(item => <li key={item}>{item}</li>)}</ul>;
}

function Score({ label, value }) {
    return <div className={styles.score}>
        <div><span>{label}</span><strong>{value}<small>/100</small></strong></div>
        <div className={styles.scoreTrack} aria-hidden="true"><span style={{ width: `${value}%` }} /></div>
    </div>;
}

export default function CommunityFruitPage() {
    const { slug } = useParams();
    const { pathname, hash } = useLocation();
    const fruit = findCommunityFruit(slug);

    useEffect(() => {
        if (!fruit || !hash) return;
        const frame = requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' }));
        return () => cancelAnimationFrame(frame);
    }, [fruit, hash]);

    if (!fruit) return <>
        <Seo title="Community fruit not found | One Piece Devil Fruits" canonical={siteUrl(pathname)} noindex />
        <Header headerShown={false} compact />
        <main className={`${fruitStyles.pageDetailWrapper} ${styles.detail}`}>
            <h1 className={styles.missingTitle}>Community fruit not found</h1>
            <p>This concept is not in the current selection.</p>
            <Link className={styles.textLink} to={COMMUNITY_PATH}>Browse community fruits</Link>
        </main>
        <Footer />
    </>;

    const seo = getCommunityFruitSeo(fruit);
    const related = communityFruits.filter(other => other.slug !== fruit.slug).slice(0, 3);

    return <>
        <Seo {...seo} type="article" />
        <Header headerShown={false} compact />
        <main className={`${fruitStyles.pageDetailWrapper} ${styles.detail}`}>
            <nav className={fruitStyles.breadcrumbs} aria-label="Breadcrumb">
                <Link to="/">All fruits</Link><span aria-hidden="true">/</span><Link to={COMMUNITY_PATH}>Community fruits</Link><span aria-hidden="true">/</span><span aria-current="page">{fruit.name}</span>
            </nav>
            <div className={styles.detailHero}>
                <div className={styles.artwork}>
                    <CommunityFruitArtwork fruit={fruit} loading="eager" />
                    {fruit.image && <small>{fruit.imageCredit}</small>}
                </div>
                <div>
                    <p className={styles.conceptLabel}>Fan-made · {fruit.type}</p>
                    <h1>{fruit.name}</h1>
                    <p className={styles.creator}><span>Created by</span><strong>{fruit.submittedBy}</strong></p>
                    <p>{fruit.about}</p>
                </div>
            </div>
            <p className={styles.editorialNote}>{COMMUNITY_EDITORIAL_NOTE}</p>
            <section id="overview" className={styles.contentSection} aria-labelledby="overview-title">
                <h2 id="overview-title">How it works</h2>
                {fruit.overview.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
            </section>
            <section id="abilities" className={styles.contentSection} aria-labelledby="abilities-title">
                <h2 id="abilities-title">Abilities</h2><DetailList items={fruit.abilities} />
            </section>
            <div className={styles.strengthsGrid}>
                <section id="strengths" className={styles.contentSection} aria-labelledby="strengths-title">
                    <h2 id="strengths-title">Strengths</h2><DetailList items={fruit.strengths} />
                </section>
                <section id="weaknesses" className={styles.contentSection} aria-labelledby="weaknesses-title">
                    <h2 id="weaknesses-title">Weaknesses</h2><DetailList items={fruit.weaknesses} />
                    <p className={styles.waterNote}>Like other Devil Fruit users, this user is weakened by immersion in water and by Seastone.</p>
                </section>
            </div>
            <section className={styles.contentSection} aria-labelledby="limits-title">
                <h2 id="limits-title">Limits and counterplay</h2>
                <dl className={styles.limits}>{[['Range', fruit.limits.range], ['Duration', fruit.limits.duration], ['Cost', fruit.limits.cost], ['Counterplay', fruit.limits.counterplay]].map(([label, value]) => <div key={label}>
                    <dt>{label}</dt><dd>{value}</dd>
                </div>)}</dl>
            </section>
            <section id="stats" className={`${styles.contentSection} ${styles.statsSection}`} aria-labelledby="stats-title">
                <h2 id="stats-title">Stats <span className={styles.scoreLabel}>Site estimates</span></h2>
                <div className={styles.scores}>
                    <Score label="Attack" value={fruit.ratings.attack} /><Score label="Defense" value={fruit.ratings.defense} />
                    <Score label="Utility" value={fruit.ratings.utility} /><Score label="Power" value={fruit.power} />
                </div>
                <p>{fruit.ratingNotes}</p>
                <RatingsGuide community />
            </section>
            <section className={styles.contentSection} aria-labelledby="more-title">
                <h2 id="more-title">More community fruits</h2>
                <ul className={styles.related}>{related.map(other => <li key={other.slug}><Link to={communityFruitPath(other)}>{other.name}</Link><span>{other.type} · By {other.submittedBy}</span></li>)}</ul>
                <Link className={styles.textLink} to={COMMUNITY_PATH}>All community fruits →</Link>
            </section>
        </main>
        <Footer />
    </>;
}
