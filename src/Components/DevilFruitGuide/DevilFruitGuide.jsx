import { Link } from 'react-router-dom';
import { DEVIL_FRUIT_GUIDE } from '../../lib/devilFruitGuide.js';
import styles from './devilFruitGuide.module.css';

export default function DevilFruitGuide({ id, hidden }) {
    return (
        <section id={id} hidden={hidden} className={styles.guide} aria-labelledby={`${id}-title`}>
            <div className={styles.overview}>
                <h2 id={`${id}-title`}>{DEVIL_FRUIT_GUIDE.title}</h2>
                <div className={styles.explanation}>
                    <p className={styles.intro}>{DEVIL_FRUIT_GUIDE.intro}</p>
                    <p className={styles.context}>{DEVIL_FRUIT_GUIDE.context}</p>
                    <p className={styles.drawback}>
                        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
                            <path d="M2 9c2-3 4 3 6 0s4 3 6 0 4 3 8 0M2 15c2-3 4 3 6 0s4 3 6 0 4 3 8 0" />
                        </svg>
                        <span>{DEVIL_FRUIT_GUIDE.drawback}</span>
                    </p>
                </div>
            </div>
            <div className={styles.typesSection}>
                <h3 className={styles.typesHeading}>Devil Fruit types</h3>
                <dl className={styles.types}>
                    {DEVIL_FRUIT_GUIDE.types.map(type => (
                        <div key={type.name} style={{ '--fruit-artwork': `url("${type.image}")` }}>
                            <dt>
                                <Link to={type.path}>
                                    {type.name}
                                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M5 12h14m-6-6 6 6-6 6" />
                                    </svg>
                                </Link>
                            </dt>
                            <dd>{type.description}</dd>
                        </div>
                    ))}
                </dl>
            </div>
        </section>
    );
}
