import { withTrailingSlash } from '../../lib/siteUrls.js';
import { useEffect } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import Header from '../../Components/header/Header.jsx';
import Footer from '../../Components/footer/footer.jsx';
import Seo from '../../Components/Seo.jsx';
import FruitImage from '../../Components/FruitImage.jsx';
import CharacterPortrait from './CharacterPortrait.jsx';
import characterIndex from '../../lib/characterIndex.js';
import { getFruitImages } from '../../lib/imagesMap.js';
import { getCharacterSeo } from '../../lib/characterSeo.js';
import { getCharacterFruits, getCharacterStory } from '../../lib/characterCatalog.js';
import useCharacterProfile from '../../hooks/useCharacterProfile.js';
import { slugify } from '../../lib/slugify.js';
import fruitStyles from '../fruits/expanded/expandedFruit.module.css';
import FruitGallery from '../fruits/expanded/FruitGallery.jsx';
import styles from './characters.module.css';

export default function CharacterPage() {
    const { slug } = useParams();
    const { hash } = useLocation();
    const { entry, profile, status, retry } = useCharacterProfile(slug);
    const story = profile && getCharacterStory(profile);
    const fruits = profile ? getCharacterFruits(profile) : [];
    const related = entry ? characterIndex.filter(other => other.slug !== slug && other.group === entry.group).slice(0, 3) : [];
    const galleryImages = profile && profile.showFruitGallery !== false ? getFruitImages(profile.fruitId) : [];

    useEffect(() => {
        if (!hash || !profile) return;
        const frame = requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' }));
        return () => cancelAnimationFrame(frame);
    }, [hash, profile]);

    return <>
        <Seo {...getCharacterSeo(entry)} noindex={!entry || status === 'error'} />
        <Header headerShown={false} />
        <main className={`${fruitStyles.pageDetailWrapper} ${styles.detailPage}`}>
            <nav className={fruitStyles.breadcrumbs} aria-label="Breadcrumb">
                <Link to="/characters/">Characters</Link>
                {entry && <><span aria-hidden="true">/</span><span aria-current="page">{entry.name}</span></>}
            </nav>
            {status === 'loading' && <div className={styles.empty} role="status"><p>Loading character…</p></div>}
            {status === 'error' && <div className={styles.empty} role="alert"><p>This character couldn’t load. Give it another try.</p><button className={styles.button} onClick={retry} type="button">Try again</button></div>}
            {status === 'not-found' && <div className={styles.empty}><h1>Character not found</h1><p>This character is not in our collection yet.</p></div>}
            {profile && <>
                <div className={fruitStyles.titleWrapper}>
                    <FruitImage fruit={{ id: profile.fruitId, name: profile.fruitName }} className="fruitImg" />
                    <h1 className={fruitStyles.pageTitle}>{profile.name}</h1>
                    <div className={fruitStyles.titleNames}>
                        <span lang="ja">{profile.japaneseName}</span>
                        <span>{profile.romanizedName}</span>
                    </div>
                    <p className={styles.profileAlias}>{profile.alias}</p>
                </div>
                <section id="overview" className={fruitStyles.sectionDetailWrapper} aria-labelledby="overview-title">
                    <div className={fruitStyles.wrapper1x2}>
                        <div className={fruitStyles.InfoWrapper}>
                            <h2 id="overview-title" className={fruitStyles.sectionTitle}>Quick facts</h2>
                            <p className={styles.overview}>{profile.about}</p>
                            <dl className={styles.facts}>
                                {[
                                    ['Group', profile.group], ['Early role', profile.role], ['Debut arc', profile.debutArc],
                                    ['First appearance', profile.firstAppearance],
                                    ['Birthday', profile.birthday], ['Height', profile.height], ['Devil Fruit', profile.fruitName],
                                ].filter(([, value]) => value).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>
                                    {label === 'Devil Fruit'
                                        ? fruits.map((fruit, index) => <span key={fruit.fruitId}>
                                            {index > 0 && ', '}<Link className={styles.fruitFactLink} to={withTrailingSlash(`/fruit/${slugify(fruit.fruitName)}`)}>{fruit.fruitName}</Link>
                                        </span>)
                                        : value}
                                </dd></div>)}
                            </dl>
                        </div>
                        <div className={fruitStyles.imgBox}><CharacterPortrait profile={profile} className={fruitStyles.userImg} /></div>
                    </div>
                </section>

                <section id="story" className={`${fruitStyles.sectionWrapper} ${styles.textSection}`} aria-labelledby="story-title">
                    <h2 id="story-title" className={fruitStyles.sectionTitle}>{profile.name}’s story</h2>
                    {story.sections.map(section => <section className={styles.storySection} key={section.title}>
                        <h3>{section.title}</h3>
                        {section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
                    </section>)}
                </section>
                <section id="abilities" className={`${fruitStyles.sectionWrapper} ${styles.textSection}`} aria-labelledby="abilities-title">
                    <h2 id="abilities-title" className={fruitStyles.sectionTitle}>Devil Fruit and fighting style</h2>
                    <div className={styles.fruitPanels}>
                        {fruits.map(fruit => <div key={fruit.fruitId} className={styles.powerPanel}>
                            <FruitImage className={styles.powerPanelImage} fruit={{ id: fruit.fruitId, name: fruit.fruitName }} loading="lazy" />
                            <div className={styles.fruitInfo}>
                                <h3 className={styles.fruitName}>{fruit.fruitName}<span>{fruit.fruitRomanizedName} · {fruit.fruitType}</span></h3>
                            </div>
                            <div className={styles.fruitActions}>
                                <Link className={styles.button} to={withTrailingSlash(`/fruit/${slugify(fruit.fruitName)}`)}>View fruit details <span aria-hidden="true">→</span></Link>
                            </div>
                        </div>)}
                    </div>
                    {profile.combat.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
                </section>
                <section id="personality" className={`${fruitStyles.sectionWrapper} ${styles.textSection}`} aria-labelledby="personality-title">
                    <h2 id="personality-title" className={fruitStyles.sectionTitle}>Personality and relationships</h2>
                    <section className={styles.storySection} aria-labelledby="personality-traits-title">
                        <h3 id="personality-traits-title">Personality</h3>
                        {profile.personality.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
                    </section>
                    <section id="relationships" className={styles.storySection} aria-labelledby="relationships-title">
                        <h3 id="relationships-title">Relationships</h3>
                        <dl className={styles.relationships}>{profile.relationships.map(relationship => <div key={relationship.name}>
                            <dt>{relationship.name}</dt><dd>{relationship.text}</dd>
                        </div>)}</dl>
                    </section>
                </section>
                <section className={`${fruitStyles.sectionWrapper} ${styles.textSection}`} aria-labelledby="details-title">
                    <h2 id="details-title" className={fruitStyles.sectionTitle}>Details and trivia</h2>
                    <ul className={styles.trivia}>{profile.details.map(detail => <li key={detail}>{detail}</li>)}</ul>
                </section>
                {galleryImages.length > 0 && <section className={fruitStyles.sectionWrapper} aria-labelledby="character-gallery-title">
                    <h2 id="character-gallery-title" className={fruitStyles.sectionTitle}><span aria-hidden="true">🖼️</span> Gallery</h2>
                    <FruitGallery key={profile.slug} images={galleryImages} fruit={{ name: profile.name }} />
                </section>}
                {related.length > 0 && <section className={`${fruitStyles.sectionWrapper} ${styles.more}`} aria-labelledby="more-characters">
                    <h2 id="more-characters" className={fruitStyles.sectionTitle}>More familiar faces</h2>
                    <div className={styles.relatedGrid}>{related.map(other => <Link key={other.slug} to={withTrailingSlash(`/characters/${other.slug}`)} className={styles.relatedCard}>
                        <CharacterPortrait profile={other} loading="lazy" />
                        <div><h3>{other.name}</h3><p lang="ja">{other.japaneseName}</p><p>{other.romanizedName}</p><span>{other.alias}</span></div>
                    </Link>)}</div>
                </section>}
            </>}
        </main>
        <Footer />
    </>;
}
