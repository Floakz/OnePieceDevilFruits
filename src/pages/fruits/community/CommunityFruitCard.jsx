import { Link } from 'react-router-dom';
import { communityFruitPath } from '../../../lib/communityFruitCatalog.js';
import CommunityFruitArtwork from './CommunityFruitArtwork.jsx';
import styles from './CommunityFruits.module.css';

export default function CommunityFruitCard({ fruit }) {
    return <Link to={communityFruitPath(fruit)} className={styles.conceptCard}>
        <div className={styles.cardArtwork}><CommunityFruitArtwork fruit={fruit} /></div>
        <div className={styles.cardHeading}>
            <h2>{fruit.name}</h2>
        </div>
        <p className={styles.cardSummary}>{fruit.about}</p>
        <div className={styles.cardMeta}>
            <div>
                <small>Creator</small>
                <span className={styles.cardCreator}>{fruit.submittedBy}</span>
            </div>
            <div>
                <small>Fruit type</small>
                <span>{fruit.type}</span>
            </div>
            <div>
                <small>Power</small>
                <span>{fruit.power}/100</span>
            </div>
        </div>
    </Link>;
}
