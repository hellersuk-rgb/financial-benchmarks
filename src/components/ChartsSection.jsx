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
    Legend
);

export default function ChartsSection({ data }) {
    const { experienceTrend, regionComparison, distributionData, userTotal } = data;

    // Chart 1: Experience vs Salary
    const expData = {
        labels: ['0–2 yrs', '3–5 yrs', '6–9 yrs', '10–14 yrs', '15+ yrs'],
        datasets: [
            {
                label: 'Typical Base Salary (£)',
                data: experienceTrend,
                borderColor: '#001f3f',
                backgroundColor: 'rgba(0, 31, 63, 0.5)',
                tension: 0.3,
            },
        ],
    };

    const expOptions = {
        responsive: true,
        plugins: {
            legend: { position: 'bottom' },
            title: { display: true, text: 'Experience vs Salary' },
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
                label: 'Typical Base Salary (£)',
                data: regionComparison,
                backgroundColor: '#001f3f',
            },
        ],
    };

    const regionOptions = {
        responsive: true,
        plugins: {
            legend: { display: false },
            title: { display: true, text: 'Salary by Region' },
        },
    };

    // Chart 3: Total Package Distribution
    // Highlight user's bin
    const distLabels = distributionData.map((d) => d.range);
    const distCounts = distributionData.map((d) => d.count);

    // Determine which bin the user falls into
    let userBinIndex = -1;
    if (userTotal < 30000) userBinIndex = 0;
    else if (userTotal < 45000) userBinIndex = 1;
    else if (userTotal < 60000) userBinIndex = 2;
    else if (userTotal < 80000) userBinIndex = 3;
    else if (userTotal < 100000) userBinIndex = 4;
    else userBinIndex = 5;

    const distColors = distLabels.map((_, i) =>
        i === userBinIndex ? '#FF851B' : '#001f3f' // Orange for user, Navy for others
    );

    const distChartData = {
        labels: distLabels,
        datasets: [
            {
                label: 'Number of Professionals',
                data: distCounts,
                backgroundColor: distColors,
            },
        ],
    };

    const distOptions = {
        responsive: true,
        plugins: {
            legend: { display: false },
            title: { display: true, text: 'Total Package Distribution' },
            tooltip: {
                callbacks: {
                    label: (context) => {
                        if (context.dataIndex === userBinIndex) {
                            return `You are here (${context.raw} others)`;
                        }
                        return `${context.raw} professionals`;
                    },
                },
            },
        },
    };

    return (
        <div className={styles.chartsContainer}>
            <div className={styles.chartCard}>
                <Line options={expOptions} data={expData} />
            </div>
            <div className={styles.chartCard}>
                <Bar options={regionOptions} data={regionData} />
            </div>
            <div className={`${styles.chartCard} ${styles.fullWidth}`}>
                <Bar options={distOptions} data={distChartData} />
                <p className={styles.chartNote}>
                    Orange bar indicates your estimated position.
                </p>
            </div>
        </div>
    );
}
