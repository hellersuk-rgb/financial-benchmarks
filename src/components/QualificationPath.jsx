import styles from './QualificationPath.module.css';

export default function QualificationPath({ data }) {
    if (!data || data.length === 0) return null;

    return (
        <div className={styles.container}>
            <h3 className={styles.title}>CILA Qualification Impact</h3>
            <p className={styles.subtitle}>Estimated base salary at each stage for your profile</p>

            <div className={styles.list}>
                {data.map((item, index) => (
                    <div
                        key={item.label}
                        className={`${styles.item} ${item.isCurrent ? styles.current : ''}`}
                    >
                        <div className={styles.labelGroup}>
                            <div className={styles.marker}>
                                {item.isCurrent && <div className={styles.dot} />}
                            </div>
                            <span className={styles.label}>{item.label}</span>
                        </div>
                        <span className={styles.value}>£{item.value.toLocaleString()}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}
