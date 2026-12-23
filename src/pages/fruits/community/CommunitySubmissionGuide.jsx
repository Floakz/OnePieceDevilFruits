import { COMMUNITY_SUBMISSION_EMAIL, COMMUNITY_SUBMISSION_FIELDS } from '../../../lib/communityFruitCatalog.js';
import styles from './CommunityFruits.module.css';

export default function CommunitySubmissionGuide({ disclosureRef }) {
    return <details ref={disclosureRef} id="submit-fruit" className={styles.submission}>
        <summary>Submit a Devil Fruit
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m7 10 5 5 5-5" /></svg>
        </summary>
        <div className={styles.submissionBody}>
        <p>Send a complete concept for review. Include the information below so readers can understand both the power and its limits.</p>
        <dl className={styles.submissionFields}>
            {COMMUNITY_SUBMISSION_FIELDS.map(([label, hint]) => <div key={label}><dt>{label}</dt><dd>{hint}</dd></div>)}
        </dl>
        <p>Artwork and Japanese names are optional. We add the editorial ratings; a published concept will always credit its creator.</p>
        <a className={styles.primaryLink} href={COMMUNITY_SUBMISSION_EMAIL}>Email your concept</a>
        <small>Opens a draft in your email app with the required fields. You can also send it to <a href="mailto:info@onepiecedevilfruits.com">info@onepiecedevilfruits.com</a>.</small>
        </div>
    </details>;
}
