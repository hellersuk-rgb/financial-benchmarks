import styles from './SummaryTile.module.css';

export default function SummaryTile({ title, value, subtext, highlight = false }) {
    return (
        <div className={`${styles.tile} ${highlight ? styles.highlight : ''}`}>
            <h3 className={styles.title}>{title}</h3>
            <div className={styles.value}>{value}</div>
            <p className={styles.subtext}>{subtext}</p>
        </div>
    );
}
