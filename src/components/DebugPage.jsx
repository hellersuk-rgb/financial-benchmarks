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
    console.log("DebugPage Parsing/Rendering");
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [expanded, setExpanded] = useState({});
    const [currentSort, setCurrentSort] = useState({ key: 'date', order: 'desc' });
    const [error, setError] = useState(null);

    const [searchTerm, setSearchTerm] = useState('');

    const fetchData = async (sortKey = 'date', sortOrder = 'desc') => {
        // Only set loading true if we don't have data yet (to avoid flicker on refresh)
        if (!data) setLoading(true);
        try {
            // Server-Side Sorting: Pass params to API
            const res = await fetch(`/api/debug/view?sort=${sortKey}&order=${sortOrder}&t=${Date.now()}`);
            if (!res.ok) throw new Error(`HTTP Error: ${res.status}`);
            const json = await res.json();
            setData(json);

            // Auto-expand top level only on first load
            if (Object.keys(expanded).length === 0 && json.groupedData) {
                const initialExpand = {};
                Object.keys(json.groupedData).forEach(job => {
                    initialExpand[job] = true;
                });
                setExpanded(initialExpand);
            }
        } catch (err) {
            console.error(err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleSort = (key) => {
        const newOrder = (currentSort.key === key && currentSort.order === 'desc') ? 'asc' : 'desc';
        setCurrentSort({ key, order: newOrder });
        fetchData(key, newOrder);
    };

    const toggle = (key) => {
        setExpanded(prev => ({ ...prev, [key]: !prev[key] }));
    };

    // Skeleton Loader Component
    const SkeletonLoader = () => (
        <div className={styles.container}>
            <div className={styles.header}>
                <div className={`${styles.skeleton} ${styles.skeletonText}`} style={{ width: '300px', height: '40px' }} />
            </div>
            <div className={styles.statsGrid}>
                {[1, 2, 3].map(i => (
                    <div key={i} className={`${styles.skeleton} ${styles.skeletonCard}`} />
                ))}
            </div>
            <div className={`${styles.skeleton} ${styles.skeletonText}`} style={{ width: '200px', marginBottom: '20px' }} />
            {[1, 2, 3].map(i => (
                <div key={i} className={`${styles.skeleton}`} style={{ height: '80px', marginBottom: '20px', borderRadius: '1rem' }} />
            ))}
        </div>
    );

    if (loading && !data) return <SkeletonLoader />;
    if (error) return <div className="text-center p-8 pt-20 text-red-600">Error: {error}</div>;
    // if (!data) return <div className="text-center p-8 pt-20">No data available.</div>; // Handled below safely

    // Calculate Stats (safe check)
    const safeData = data || { totalCount: 0, groupedData: {} };
    const totalSubmissions = safeData.totalCount;
    let totalSalary = 0;
    let maxSalary = 0;

    // Filter Logic
    const filteredGroupedData = {};
    Object.entries(safeData.groupedData).forEach(([jobTitle, disciplines]) => {
        const filteredDisciplines = {};
        let hasMatch = false;

        Object.entries(disciplines).forEach(([discipline, rows]) => {
            const matches = rows.filter(row => {
                const searchLower = searchTerm.toLowerCase();
                return (
                    row.id.toString().includes(searchLower) ||
                    discipline.toLowerCase().includes(searchLower) ||
                    jobTitle.toLowerCase().includes(searchLower) ||
                    (row.region && row.region.toLowerCase().includes(searchLower))
                );
            });

            if (matches.length > 0) {
                filteredDisciplines[discipline] = matches;
                hasMatch = true;
            }
        });

        if (hasMatch) {
            filteredGroupedData[jobTitle] = filteredDisciplines;
        }
    });

    // Recalculate stats from the new data structure (using FULL data, not filtered, for accurate top-level stats)
    // OR should stats reflect filter? Usually stats reflect global. Let's keep stats global.
    Object.values(safeData.groupedData).forEach(disciplines => {
        Object.values(disciplines).flat().forEach(row => {
            totalSalary += row.baseSalary || 0;
            if ((row.totalPackage || 0) > maxSalary) maxSalary = row.totalPackage;
        });
    });

    const avgSalary = totalSubmissions > 0 ? Math.round(totalSalary / totalSubmissions) : 0;

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h1 className={styles.title}>Admin Dashboard</h1>

                <div style={{ display: 'flex', gap: '1rem' }}>
                    <input
                        type="text"
                        placeholder="Search records..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className={styles.searchInput}
                        style={{
                            padding: '0.75rem',
                            borderRadius: '0.5rem',
                            border: '1px solid #cbd5e1',
                            minWidth: '250px'
                        }}
                    />
                    <button onClick={() => fetchData(currentSort.key, currentSort.order)} className={styles.refreshBtn}>
                        <RefreshCw size={18} /> Refresh Data
                    </button>
                </div>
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

            {/* Chart Section - Disabled */}
            {/*
            <div style={{ background: 'white', padding: '2rem', borderRadius: '1rem', marginBottom: '3rem', border: '1px solid #e2e8f0' }}>
                <Bar data={chartData} options={chartOptions} height={80} />
            </div>
            */}

            {/* Detailed Data */}
            <h2 className={styles.sectionTitle}>Detailed Records</h2>

            {Object.entries(filteredGroupedData).map(([jobTitle, disciplines]) => (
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
                                                    <th
                                                        onClick={() => handleSort('date')}
                                                        style={{ cursor: 'pointer', userSelect: 'none' }}
                                                    >
                                                        Date {currentSort.key === 'date' && (currentSort.order === 'asc' ? '↑' : '↓')}
                                                    </th>
                                                    <th>ID</th>
                                                    <th>Exp</th>
                                                    <th
                                                        className={styles.amount}
                                                        onClick={() => handleSort('base')}
                                                        style={{ cursor: 'pointer', userSelect: 'none' }}
                                                    >
                                                        Base {currentSort.key === 'base' && (currentSort.order === 'asc' ? '↑' : '↓')}
                                                    </th>
                                                    <th
                                                        className={styles.amount}
                                                        onClick={() => handleSort('total')}
                                                        style={{ cursor: 'pointer', userSelect: 'none' }}
                                                    >
                                                        Total {currentSort.key === 'total' && (currentSort.order === 'asc' ? '↑' : '↓')}
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {rows.map(row => (
                                                    <tr key={row.id}>
                                                        <td style={{ fontSize: '0.8em', color: '#666' }}>
                                                            {row.createdAt ? new Date(row.createdAt).toLocaleDateString() : '-'}
                                                        </td>
                                                        <td>{row.id}</td>
                                                        <td>{row.experience ? row.experience.split(' ')[0] : '-'}</td>
                                                        <td className={styles.amount}>£{(row.baseSalary ? row.baseSalary / 1000 : 0).toFixed(0)}k</td>
                                                        <td className={`${styles.amount} ${styles.total} ${row.totalPackage > 150000 ? styles.outlier : ''}`}>
                                                            £{(row.totalPackage ? row.totalPackage / 1000 : 0).toFixed(0)}k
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
