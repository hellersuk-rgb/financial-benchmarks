import { useState } from 'react';
import SubmissionWizard from './SubmissionWizard';
import ResultsDashboard from './ResultsDashboard';

function BenchmarkPage() {
    const [results, setResults] = useState(null);
    const [formData, setFormData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleFormSubmit = async (data) => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch('/api/submit', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
            });

            if (!response.ok) {
                throw new Error('Failed to fetch benchmarks');
            }

            const resultData = await response.json();
            setResults(resultData);
            setFormData(data);
        } catch (err) {
            console.error(err);
            setError('Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleReset = () => {
        setResults(null);
        setFormData(null);
        setError(null);
    };

    if (results) {
        return (
            <div className="container">
                <button
                    onClick={handleReset}
                    style={{
                        marginBottom: '1rem',
                        padding: '0.5rem 1rem',
                        background: 'none',
                        border: 'none',
                        color: '#64748b',
                        cursor: 'pointer',
                        textDecoration: 'underline'
                    }}
                >
                    ← Back to Form
                </button>
                <ResultsDashboard data={results} formData={formData} />
            </div>
        );
    }

    return (
        <div className="container">
            <div style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem 0' }}>
                <h1 style={{
                    textAlign: 'center',
                    marginBottom: '2rem',
                    color: '#0f172a',
                    fontSize: '2.5rem',
                    fontWeight: '800'
                }}>
                    Calculate Your Market Value
                </h1>
                {error && (
                    <div style={{
                        padding: '1rem',
                        backgroundColor: '#fee2e2',
                        color: '#991b1b',
                        borderRadius: '0.5rem',
                        marginBottom: '1rem',
                        textAlign: 'center'
                    }}>
                        {error}
                    </div>
                )}
                {loading ? (
                    <div style={{ textAlign: 'center', padding: '4rem' }}>
                        <div className="loading-spinner"></div>
                        <p style={{ marginTop: '1rem', color: '#64748b' }}>Analyzing market data...</p>
                    </div>
                ) : (
                    <SubmissionWizard onSubmit={handleFormSubmit} />
                )}
            </div>
        </div>
    );
}

export default BenchmarkPage;
