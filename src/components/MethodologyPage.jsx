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
                    {/* Card 1 */}
                    <div className={styles.card}>
                        <div className={`${styles.iconBox} ${styles.blueIcon}`}>
                            <svg className={styles.iconSvg} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4"></path></svg>
                        </div>
                        <h3>Real Market Data</h3>
                        <p>Seeded with 2025 Financial Planning & Wealth Management recruitment data. We use a hybrid model that blends this baseline with live user submissions.</p>
                    </div>

                    {/* Card 2 */}
                    <div className={styles.card}>
                        <div className={`${styles.iconBox} ${styles.emeraldIcon}`}>
                            <svg className={styles.iconSvg} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                        </div>
                        <h3>Smart Weighting</h3>
                        <p>Our algorithm automatically filters statistical outliers (&gt;1.5x deviation) and gradually moves to 100% live data once enough submissions are gathered for each specific category.</p>
                    </div>

                    {/* Card 3 */}
                    <div className={styles.card}>
                        <div className={`${styles.iconBox} ${styles.purpleIcon}`}>
                            <svg className={styles.iconSvg} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg>
                        </div>
                        <h3>Privacy First</h3>
                        <p>We don't store names, emails, or employer details. Data is aggregated by role and region only, ensuring complete anonymity.</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
