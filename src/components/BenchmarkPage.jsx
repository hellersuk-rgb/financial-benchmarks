import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import SubmissionWizard from './SubmissionWizard';
import ResultsDashboard from './ResultsDashboard';

function BenchmarkPage() {
    const [results, setResults] = useState(null);
    const [formData, setFormData] = useState(null);

    const submissionMutation = useMutation({
        mutationFn: async (data) => {
            const response = await fetch('/api/submit', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
                console.error('Fetch failed:', {
                    status: response.status,
                    statusText: response.statusText,
                    error: errorData
                });
                throw new Error(errorData.error || 'Failed to fetch benchmarks');
            }

            return response.json();
        },
        onSuccess: (resultData, variables) => {
            setResults(resultData);
            setFormData(variables);
        }
    });

    const handleFormSubmit = (data) => {
        submissionMutation.mutate(data);
    };

    const handleReset = () => {
        setResults(null);
        setFormData(null);
        submissionMutation.reset();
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
                        color: 'var(--color-slate-500)',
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
                    color: 'var(--color-slate-900)',
                    fontSize: '2.5rem',
                    fontWeight: '800'
                }}>
                    Calculate Your Market Value
                </h1>
                {submissionMutation.isError && (
                    <div style={{
                        padding: '1rem',
                        backgroundColor: 'var(--color-red-100)',
                        color: 'var(--color-red-800)',
                        borderRadius: '0.5rem',
                        marginBottom: '1rem',
                        textAlign: 'center'
                    }}>
                        {submissionMutation.error.message}
                    </div>
                )}
                {submissionMutation.isPending ? (
                    <div style={{ textAlign: 'center', padding: '4rem' }}>
                        <div className="loading-spinner"></div>
                        <p style={{ marginTop: '1rem', color: 'var(--color-slate-500)' }}>Analyzing market data...</p>
                    </div>
                ) : (
                    <SubmissionWizard onSubmit={handleFormSubmit} />
                )}
            </div>
        </div>
    );
}

export default BenchmarkPage;
