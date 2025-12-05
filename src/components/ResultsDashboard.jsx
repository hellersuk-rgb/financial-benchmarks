import QualificationPath from './QualificationPath';
import SummaryTile from './SummaryTile';
import ChartsSection from './ChartsSection';
import Insights from './Insights';
import styles from './ResultsDashboard.module.css';

export default function ResultsDashboard({ data, formData }) {
    const benchmarks = data;
    const totalPackage = benchmarks.userTotal;

    return (
        <div className={styles.dashboard}>
            <div className={styles.transparencyBanner}>
                These figures are seeded from market ranges and will refine automatically as more professionals contribute anonymous data.
            </div>

            <div className={styles.section}>
                <h2 className={styles.sectionTitle}>Your Benchmark</h2>
                <div className={styles.tilesGrid}>
                    <SummaryTile
                        title="Median for your profile"
                        value={`£${benchmarks.median.toLocaleString()}`}
                        subtext="Typical base salary for similar roles"
                    />
                    <SummaryTile
                        title="Typical range"
                        value={`£${benchmarks.rangeLow.toLocaleString()} - £${benchmarks.rangeHigh.toLocaleString()}`}
                        subtext="What most professionals with a similar profile earn"
                    />
                    <SummaryTile
                        title="Your total package"
                        value={`£${totalPackage.toLocaleString()}`}
                        subtext="Base + bonus"
                        highlight={true}
                    />
                </div>
            </div>

            <div className={styles.section}>
                <h2 className={styles.sectionTitle}>Career Progression</h2>
                <div className={styles.modifiersGrid}>
                    <QualificationPath data={benchmarks.qualificationTrend} />
                </div>
            </div>

            <div className={styles.section}>
                <h2 className={styles.sectionTitle}>Market Analysis</h2>
                <ChartsSection data={benchmarks} />
            </div>

            <Insights />
        </div>
    );
}
