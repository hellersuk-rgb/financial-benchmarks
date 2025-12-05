import { useState, useEffect } from 'react';
import { ChevronDown, ChevronRight, RefreshCw } from 'lucide-react';

export default function DebugPage() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [expanded, setExpanded] = useState({});

    const fetchData = async () => {
        setLoading(true);
        try {
            // Use relative path so it works in prod and dev
            const res = await fetch('/api/debug/view');
            const json = await res.json();
            setData(json);
            // Auto-expand all by default for quick view
            const allExpanded = {};
            if (json.groupedData) {
                Object.keys(json.groupedData).forEach(job => {
                    allExpanded[job] = true;
                    Object.keys(json.groupedData[job]).forEach(disc => {
                        allExpanded[`${job}-${disc}`] = true;
                    });
                });
            }
            setExpanded(allExpanded);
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

    if (loading) return <div className="p-8 text-center">Loading data...</div>;
    if (!data) return <div className="p-8 text-center">No data found.</div>;

    return (
        <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1>Live Data Dashboard</h1>
                <button
                    onClick={fetchData}
                    style={{
                        display: 'flex', alignItems: 'center', gap: '0.5rem',
                        padding: '0.5rem 1rem', background: '#0f172a', color: 'white',
                        border: 'none', borderRadius: '0.5rem', cursor: 'pointer'
                    }}
                >
                    <RefreshCw size={16} /> Refresh ({data.totalCount} submissions)
                </button>
            </div>

            {Object.entries(data.groupedData).map(([jobTitle, disciplines]) => (
                <div key={jobTitle} style={{ marginBottom: '1.5rem', border: '1px solid #e2e8f0', borderRadius: '0.5rem', overflow: 'hidden' }}>
                    <div
                        onClick={() => toggle(jobTitle)}
                        style={{
                            padding: '1rem', background: '#f8fafc', cursor: 'pointer',
                            display: 'flex', alignItems: 'center', fontWeight: 'bold', fontSize: '1.1rem'
                        }}
                    >
                        {expanded[jobTitle] ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                        <span style={{ marginLeft: '0.5rem' }}>{jobTitle}</span>
                    </div>

                    {expanded[jobTitle] && (
                        <div style={{ padding: '1rem' }}>
                            {Object.entries(disciplines).map(([discipline, rows]) => (
                                <div key={discipline} style={{ marginBottom: '1rem' }}>
                                    <div
                                        onClick={() => toggle(`${jobTitle}-${discipline}`)}
                                        style={{
                                            padding: '0.5rem', background: '#f1f5f9', cursor: 'pointer',
                                            display: 'flex', alignItems: 'center', fontWeight: '600', borderRadius: '0.25rem'
                                        }}
                                    >
                                        {expanded[`${jobTitle}-${discipline}`] ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                                        <span style={{ marginLeft: '0.5rem' }}>{discipline} ({rows.length})</span>
                                    </div>

                                    {expanded[`${jobTitle}-${discipline}`] && (
                                        <div style={{ overflowX: 'auto', marginTop: '0.5rem' }}>
                                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                                                <thead>
                                                    <tr style={{ borderBottom: '2px solid #e2e8f0', textAlign: 'left' }}>
                                                        <th style={{ padding: '0.5rem' }}>ID</th>
                                                        <th style={{ padding: '0.5rem' }}>Region</th>
                                                        <th style={{ padding: '0.5rem' }}>Exp</th>
                                                        <th style={{ padding: '0.5rem' }}>Qual</th>
                                                        <th style={{ padding: '0.5rem', textAlign: 'right' }}>Base (£)</th>
                                                        <th style={{ padding: '0.5rem', textAlign: 'right' }}>Bonus (£)</th>
                                                        <th style={{ padding: '0.5rem', textAlign: 'right' }}>Total (£)</th>
                                                        <th style={{ padding: '0.5rem' }}>Date</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {rows.map(row => (
                                                        <tr key={row.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                                            <td style={{ padding: '0.5rem' }}>{row.id}</td>
                                                            <td style={{ padding: '0.5rem' }}>{row.region}</td>
                                                            <td style={{ padding: '0.5rem' }}>{row.experience}</td>
                                                            <td style={{ padding: '0.5rem' }}>{row.qualification}</td>
                                                            <td style={{ padding: '0.5rem', textAlign: 'right' }}>{row.baseSalary.toLocaleString()}</td>
                                                            <td style={{ padding: '0.5rem', textAlign: 'right' }}>{row.bonus.toLocaleString()}</td>
                                                            <td style={{ padding: '0.5rem', textAlign: 'right', fontWeight: 'bold' }}>{row.totalPackage.toLocaleString()}</td>
                                                            <td style={{ padding: '0.5rem', color: '#64748b' }}>{new Date(row.createdAt).toLocaleDateString()}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
}
