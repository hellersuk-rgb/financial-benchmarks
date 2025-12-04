import { useState } from 'react';
import InputForm from './InputForm';
import ResultsDashboard from './ResultsDashboard';

export default function BenchmarkPage() {
    const [formData, setFormData] = useState(null);
    const [benchmarks, setBenchmarks] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleFormSubmit = async (data) => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch('http://localhost:3001/api/submit', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
            });

            if (!response.ok) {
                throw new Error('Failed to fetch benchmarks');
            }

            const result = await response.json();
            setBenchmarks(result);
            setFormData(data);
            window.scrollTo(0, 0);
        } catch (err) {
            console.error(err);
            setError('Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div style={{ padding: '4rem', textAlign: 'center', color: '#fff' }}>
                <h2>Calculating benchmarks...</h2>
            </div>
        );
    }

    if (error) {
        return (
            <div style={{ padding: '4rem', textAlign: 'center', color: '#ef4444' }}>
                <h2>{error}</h2>
                <button onClick={() => setError(null)} style={{ marginTop: '1rem', padding: '0.5rem 1rem' }}>
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div style={{ padding: '2rem 1rem', maxWidth: '1200px', margin: '0 auto' }}>
            {!benchmarks ? (
                <InputForm onSubmit={handleFormSubmit} />
            ) : (
                <ResultsDashboard data={benchmarks} formData={formData} />
            )}
        </div>
    );
}
