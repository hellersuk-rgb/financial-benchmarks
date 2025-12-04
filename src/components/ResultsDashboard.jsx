import SummaryTile from './SummaryTile';
import ChartsSection from './ChartsSection';
import Insights from './Insights';
import styles from './ResultsDashboard.module.css';

export default function ResultsDashboard({ data, formData }) {
    const benchmarks = data;
    const totalPackage = benchmarks.userTotal;

    // Modifiers logic (Mocked for now based on requirements)
    const acilaUplift = formData.qualification.includes('ACILA') ? 'Included' : '+15-20%';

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
                <h2 className={styles.sectionTitle}>Modifiers & Context</h2>
                <div className={styles.modifiersGrid}>
                    <SummaryTile
                        title="ACILA/FCILA uplift"
                        value={acilaUplift}
                        subtext="Typical salary difference where ACILA or FCILA is held"
                    />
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
