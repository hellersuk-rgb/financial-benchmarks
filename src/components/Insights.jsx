import styles from './Insights.module.css';

export default function Insights() {
    const insights = [
        {
            title: '3–7 years',
            text: 'Steepest growth period in UK loss adjusting careers.',
        },
        {
            title: 'Professional qualifications',
            text: 'ACILA and FCILA often improve earning potential.',
        },
        {
            title: 'Region matters',
            text: 'Some areas pay more depending on travel demand and role complexity.',
        },
        {
            title: 'Senior roles vary widely',
            text: 'Responsibilities and packages differ significantly between employers.',
        },
    ];

    return (
        <div className={styles.container}>
            <h2 className={styles.heading}>Key Insights</h2>
            <div className={styles.grid}>
                {insights.map((insight, index) => (
                    <div key={index} className={styles.card}>
                        <h3 className={styles.cardTitle}>{insight.title}</h3>
                        <p className={styles.cardText}>{insight.text}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}
