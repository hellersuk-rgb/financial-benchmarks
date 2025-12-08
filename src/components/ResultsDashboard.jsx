import { motion } from 'framer-motion';
import QualificationPath from './QualificationPath';
import SummaryTile from './SummaryTile';
import ChartsSection from './ChartsSection';
import CountUp from './CountUp';
import styles from './ResultsDashboard.module.css';

export default function ResultsDashboard({ data, formData }) {
    const benchmarks = data;
    const totalPackage = benchmarks.userTotal;

    const containerVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: {
            opacity: 1,
            y: 0,
            transition: { duration: 0.6, ease: "easeOut", staggerChildren: 0.1 }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 10 },
        visible: { opacity: 1, y: 0 }
    };

    return (
        <motion.div
            className={styles.dashboard}
            variants={containerVariants}
            initial="hidden"
            animate="visible"
        >
            <div className={styles.transparencyBanner}>
                These figures are seeded from market ranges and will refine automatically as more professionals contribute anonymous data.
            </div>

            <motion.div className={styles.section} variants={itemVariants}>
                <h2 className={styles.sectionTitle}>Your Benchmark</h2>
                <div className={styles.tilesGrid}>
                    <SummaryTile
                        title="Median for your profile"
                        value={benchmarks.median ? <CountUp value={benchmarks.median} prefix="£" /> : 'Awaiting data'}
                        subtext={benchmarks.median ? "Typical base salary for similar roles" : `Need ${3 - benchmarks.submissionCount} more submissions`}
                    />
                    <SummaryTile
                        title="Typical range"
                        value={benchmarks.rangeLow ? (
                            <span>
                                <CountUp value={benchmarks.rangeLow} prefix="£" /> - <CountUp value={benchmarks.rangeHigh} prefix="£" />
                            </span>
                        ) : '—'}
                        subtext="What most professionals with a similar profile earn"
                    />
                    <SummaryTile
                        title="Your total package"
                        value={<CountUp value={totalPackage} prefix="£" />}
                        subtext="Base + bonus"
                        highlight={true}
                    />
                </div>
            </motion.div>

            <motion.div className={styles.section} variants={itemVariants}>
                <h2 className={styles.sectionTitle}>Career Progression</h2>
                <div className={styles.modifiersGrid}>
                    <QualificationPath data={benchmarks.qualificationTrend} />
                </div>
            </motion.div>

            <motion.div className={styles.section} variants={itemVariants}>
                <h2 className={styles.sectionTitle}>Market Analysis</h2>
                <ChartsSection data={benchmarks} />
            </motion.div>

        </motion.div>
    );
}
