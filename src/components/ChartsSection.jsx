import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
    Filler // Required for 'fill: true'
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import styles from './ChartsSection.module.css';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

export default function ChartsSection({ data }) {
    const { experienceTrend, regionComparison } = data;

    // Helper to check if we have valid data (non-null values)
    const hasExpData = experienceTrend && experienceTrend.some(v => v !== null);
    const hasRegData = regionComparison && regionComparison.some(v => v !== null);

    // Chart 1: Experience vs Salary
    const expData = {
        labels: ['0–2 yrs', '3–5 yrs', '6–9 yrs', '10–14 yrs', '15+ yrs'],
        datasets: [
            {
                label: 'Average Base Salary (£)',
                data: experienceTrend || [],
                borderColor: '#001f3f',
                backgroundColor: (context) => {
                    const ctx = context.chart.ctx;
                    const gradient = ctx.createLinearGradient(0, 0, 0, 400); // Approximate height, or use context.chart.chartArea
                    gradient.addColorStop(0, 'rgba(0, 31, 63, 0.6)');
                    gradient.addColorStop(1, 'rgba(0, 31, 63, 0.0)');
                    return gradient;
                },
                tension: 0.4, // Smoother curve
                fill: true,   // Enable the gradient fill
                pointBackgroundColor: '#ffffff',
                pointBorderColor: '#001f3f',
                pointBorderWidth: 2,
                pointRadius: 4,
                pointHoverRadius: 6
            },
        ],
    };

    const expOptions = {
        responsive: true,
        animation: {
            duration: 2000,
            easing: 'easeOutQuart'
        },
        plugins: {
            legend: { display: false },
            title: { display: true, text: 'Experience vs Salary (Live Data)' },
        },
    };

    // Chart 2: Salary by Region
    const regionData = {
        labels: [
            'London',
            'South East',
            'South West',
            'Midlands',
            'North West',
            'North East',
            'Scotland',
            'Wales',
            'N. Ireland',
            'Remote',
        ],
        datasets: [
            {
                label: 'Average Base Salary (£)',
                data: regionComparison || [],
                backgroundColor: '#001f3f',
            },
        ],
    };

    const regionOptions = {
        responsive: true,
        animation: {
            duration: 2000,
            easing: 'easeOutQuart'
        },
        plugins: {
            legend: { display: false },
            title: { display: true, text: 'Salary by Region (Live Data)' },
        },
    };

    return (
        <div className={styles.chartsContainer}>
            <div className={styles.chartCard}>
                {hasExpData ? (
                    <Line options={expOptions} data={expData} />
                ) : (
                    <div className={styles.noData}>
                        <p><strong>Experience Trend</strong></p>
                        <p>Not enough data yet. Contribute to unlock!</p>
                    </div>
                )}
            </div>
            <div className={styles.chartCard}>
                {hasRegData ? (
                    <Bar options={regionOptions} data={regionData} />
                ) : (
                    <div className={styles.noData}>
                        <p><strong>Regional Analysis</strong></p>
                        <p>Not enough data yet. Contribute to unlock!</p>
                    </div>
                )}
            </div>
        </div>
    );
}
