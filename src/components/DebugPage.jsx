import { useState, useEffect } from 'react';
import { ChevronDown, ChevronRight, RefreshCw, BarChart3, Users, PoundSterling } from 'lucide-react';
import { Bar } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';
import styles from './DebugPage.module.css';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend
);

export default function DebugPage() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [expanded, setExpanded] = useState({});

    const fetchData = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/debug/view');
            const json = await res.json();
            setData(json);

            // Auto-expand top level only
            const initialExpand = {};
            if (json.groupedData) {
                Object.keys(json.groupedData).forEach(job => {
                    initialExpand[job] = true;
                });
            }
            setExpanded(initialExpand);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const toggle = (key) => {
        setExpanded(prev => ({ ...prev, [key]: !prev[key] }));
    };

    if (loading) return <div className="flex justify-center items-center h-screen">Loading dashboard...</div>;
    if (!data) return <div className="text-center p-8">No data available.</div>;

    // Calculate Stats
    const totalSubmissions = data.totalCount;
    let totalSalary = 0;
    let maxSalary = 0;
    let disciplineCounts = {};

    Object.values(data.groupedData).forEach(disciplines => {
        Object.entries(disciplines).forEach(([disc, rows]) => {
            disciplineCounts[disc] = (disciplineCounts[disc] || 0) + rows.length;
            rows.forEach(row => {
                totalSalary += row.baseSalary;
                if (row.totalPackage > maxSalary) maxSalary = row.totalPackage;
            });
        });
    });

    const avgSalary = totalSubmissions > 0 ? Math.round(totalSalary / totalSubmissions) : 0;

    // Chart Data
    const chartData = {
        labels: Object.keys(disciplineCounts),
        datasets: [
            {
                label: 'Submissions',
                data: Object.values(disciplineCounts),
                backgroundColor: 'rgba(15, 23, 42, 0.8)',
                borderRadius: 4,
            },
        ],
    };

    const chartOptions = {
        responsive: true,
        plugins: {
            legend: { display: false },
            title: { display: true, text: 'Submissions by Discipline' },
        },
        scales: {
            y: { beginAtZero: true, ticks: { stepSize: 1 } }
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h1 className={styles.title}>Admin Dashboard</h1>
                <button onClick={fetchData} className={styles.refreshBtn}>
                    <RefreshCw size={18} /> Refresh Data
                </button>
            </div>

            {/* Stats Overview */}
            <div className={styles.statsGrid}>
                <div className={styles.statCard}>
                    <div className={styles.statLabel}><Users size={16} style={{ display: 'inline', marginRight: 8 }} /> Total Submissions</div>
                    <div className={styles.statValue}>{totalSubmissions}</div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statLabel}><PoundSterling size={16} style={{ display: 'inline', marginRight: 8 }} /> Avg Base Salary</div>
                    <div className={styles.statValue}>£{avgSalary.toLocaleString()}</div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statLabel}><BarChart3 size={16} style={{ display: 'inline', marginRight: 8 }} /> Top Earner</div>
                    <div className={styles.statValue}>£{maxSalary.toLocaleString()}</div>
                </div>
            </div>

            {/* Chart Section */}
            <div style={{ background: 'white', padding: '2rem', borderRadius: '1rem', marginBottom: '3rem', border: '1px solid #e2e8f0' }}>
                <Bar data={chartData} options={chartOptions} height={80} />
            </div>

            {/* Detailed Data */}
            <h2 className={styles.sectionTitle}>Detailed Records</h2>

            {Object.entries(data.groupedData).map(([jobTitle, disciplines]) => (
                <div key={jobTitle} className={styles.jobGroup}>
                    <div className={styles.jobHeader} onClick={() => toggle(jobTitle)}>
                        {expanded[jobTitle] ? <ChevronDown size={24} /> : <ChevronRight size={24} />}
                        <span className={styles.jobTitle}>{jobTitle}</span>
                        <span className={styles.countBadge} style={{ marginLeft: 'auto' }}>
                            {Object.values(disciplines).reduce((acc, rows) => acc + rows.length, 0)} records
                        </span>
                    </div>

                    {expanded[jobTitle] && (
                        <div className={styles.disciplineGrid}>
                            {Object.entries(disciplines).map(([discipline, rows]) => (
                                <div key={discipline} className={styles.disciplineCard}>
                                    <div className={styles.disciplineHeader}>
                                        <span>{discipline}</span>
                                        <span className={styles.countBadge}>{rows.length}</span>
                                    </div>
                                    <div className={styles.tableContainer}>
                                        <table className={styles.table}>
                                            <thead>
                                                <tr>
                                                    <th>ID</th>
                                                    <th>Exp</th>
                                                    <th className={styles.amount}>Base</th>
                                                    <th className={styles.amount}>Total</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {rows.map(row => (
                                                    <tr key={row.id}>
                                                        <td>{row.id}</td>
                                                        <td>{row.experience.split(' ')[0]}</td>
                                                        <td className={styles.amount}>£{(row.baseSalary / 1000).toFixed(0)}k</td>
                                                        <td className={`${styles.amount} ${styles.total} ${row.totalPackage > 150000 ? styles.outlier : ''}`}>
                                                            £{(row.totalPackage / 1000).toFixed(0)}k
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
}
