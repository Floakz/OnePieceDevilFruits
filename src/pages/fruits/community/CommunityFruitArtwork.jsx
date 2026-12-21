import FruitImage from '../../../Components/FruitImage.jsx';
import styles from './CommunityFruits.module.css';

export default function CommunityFruitArtwork({ fruit, className = '', loading = 'lazy' }) {
    return fruit.image
        ? <FruitImage src={fruit.image} alt={`${fruit.name} — ${fruit.imageCredit || 'concept illustration'}`} className={className} loading={loading} />
        : <span className={`${styles.conceptInitial} ${className}`} aria-hidden="true">{fruit.name.charAt(0)}</span>;
}
