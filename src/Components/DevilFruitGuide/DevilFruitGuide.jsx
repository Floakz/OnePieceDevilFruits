import { Link } from 'react-router-dom';
import { DEVIL_FRUIT_GUIDE } from '../../lib/devilFruitGuide.js';
import styles from './devilFruitGuide.module.css';

export default function DevilFruitGuide({ id, hidden }) {
    return (
        <section id={id} hidden={hidden} className={styles.guide} aria-labelledby={`${id}-title`}>
            <h2 id={`${id}-title`}>{DEVIL_FRUIT_GUIDE.title}</h2>
            <p className={styles.intro}>{DEVIL_FRUIT_GUIDE.intro}</p>
            <p className={styles.drawback}>{DEVIL_FRUIT_GUIDE.drawback}</p>
            <h3 className={styles.typesHeading}>Devil Fruit types</h3>
            <dl className={styles.types}>
                {DEVIL_FRUIT_GUIDE.types.map(type => (
                    <div key={type.name} style={{ '--fruit-artwork': `url("${type.image}")` }}>
                        <dt><Link to={type.path}>{type.name}</Link></dt>
                        <dd>{type.description}</dd>
                    </div>
                ))}
            </dl>
        </section>
    );
}
