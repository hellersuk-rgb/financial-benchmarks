import styles from './MethodologyPage.module.css';
import { Database, Users, Shield } from 'lucide-react';

export default function MethodologyPage() {
    return (
        <div className={styles.methodology}>
            <div className={styles.container}>
                <div className={styles.header}>
                    <small>TRANSPARENCY</small>
                    <h1>Where does the data come from?</h1>
                    <p>We believe salary benchmarking only works when people trust the source. Here's exactly how we collect and process data.</p>
                </div>

                <div className={styles.cardGrid}>
                    <div className={styles.card}>
                        <div className={styles.iconBox}><Database size={24} /></div>
                        <h3>Seeded by real market ranges</h3>
                        <p>Initial figures are based on aggregated, anonymised salary bands gathered by a specialist recruiter in the UK loss adjusting and claims market. They're ranges, not exact numbers, and will be refined over time.</p>
                    </div>

                    <div className={styles.card}>
                        <div className={styles.iconBox}><Users size={24} /></div>
                        <h3>Refined by your anonymous submissions</h3>
                        <p>As more people contribute, the tool updates its medians and ranges. We focus on typical ranges and medians rather than outliers.</p>
                    </div>

                    <div className={styles.card}>
                        <div className={styles.iconBox}><Shield size={24} /></div>
                        <h3>No scraping, no personal data</h3>
                        <p>We do not scrape personal salary profiles from other sites. We don't ask for your name, email, or employer. Only aggregated statistics are shown.</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
