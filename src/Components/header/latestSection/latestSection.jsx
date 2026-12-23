import { withTrailingSlash } from '../../../lib/siteUrls.js';
import { useEffect, useMemo, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import styles from './latestSection.module.css';
import useFruits from '../../../hooks/useFruits.js';
import FruitImage from '../../FruitImage.jsx';
import { slugify } from '../../../lib/slugify.js';

export default function LatestSection() {
    const { fruits, status, retry } = useFruits();
    const [displayedNr, setDisplayedNr] = useState(() => window.matchMedia('(max-width: 850px)').matches ? 7 : 1);
    const containerRef = useRef(null);
    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;
        const observer = new ResizeObserver(([entry]) => {
            const isMobile = window.matchMedia('(max-width: 850px)').matches;
            setDisplayedNr(isMobile ? 7 : Math.max(1, Math.floor((entry.contentRect.width - 70) / 170)));
        });
        observer.observe(container);
        return () => observer.disconnect();
    }, []);
    const displayedFruits = useMemo(() => fruits.slice(-displayedNr).reverse(), [fruits, displayedNr]);
    return <div ref={containerRef} className={styles.latestSection} aria-busy={status === 'loading'}>
        <h3 className={styles.latestLabel}>LATEST ADDED</h3>
        {status === 'loading' ? <>
            <span className="visually-hidden" role="status">Loading the latest fruits…</span>
            <div className={styles.fruitList} aria-hidden="true">
                {Array.from({ length: displayedNr }, (_, index) => <div key={index} className={`${styles.newFruitItem} ${styles.placeholder}`}>
                    <span className={styles.placeholderImage} /><span className={styles.placeholderName} />
                </div>)}
            </div>
        </> : status === 'error' || !fruits.length ? <div className={styles.message} role="status">
            <p>{status === 'error' ? 'The latest fruits couldn’t load.' : 'No fruits have been added yet.'}</p>
            {status === 'error' && <button type="button" onClick={retry}>Try again</button>}
        </div> : <div className={styles.fruitList}>
            {displayedFruits.map(fruit => <Link key={fruit.id} to={withTrailingSlash(`/fruit/${slugify(fruit.name)}`)} className={styles.newFruitItem}>
                <FruitImage fruit={fruit} alt={fruit.name} width="130" height="90" /><p>{fruit.name}</p>
            </Link>)}
        </div>}
    </div>;
}
