import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import { initializeDb, getDb } from './db.js';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(bodyParser.json());

// Helper to calculate total package (same logic as frontend)
// Helper to calculate total package (same logic as frontend)
function calculateTotalPackage(base, bonusInput) {
    // Bonus is now always treated as a value (£)
    return base + bonusInput;
}

// Seeded logic (moved from frontend)
function generateBenchmarks(profile, userTotal) {
    const baseLine = 30000;

    const expMultipliers = {
        '0–2 yrs': 1.0,
        '3–5 yrs': 1.2,
        '6–9 yrs': 1.4,
        '10–14 yrs': 1.7,
        '15+ yrs': 2.0,
    };
    const expMult = expMultipliers[profile.experience] || 1.0;

    const regionMultipliers = {
        'London': 1.25,
        'South East': 1.15,
        'South West': 1.05,
        'Midlands': 1.0,
        'North West': 1.0,
        'North East': 0.95,
        'Scotland': 1.0,
        'Wales': 0.95,
        'Northern Ireland': 0.95,
        'Remote UK': 1.05,
    };
    const regMult = regionMultipliers[profile.region] || 1.0;

    const typicalBase = Math.round(baseLine * expMult * regMult * 1000) / 1000;
    const rangeLow = Math.round(typicalBase * 0.85);
    const rangeHigh = Math.round(typicalBase * 1.15);

    const experienceTrend = Object.keys(expMultipliers).map(exp => {
        return Math.round(baseLine * expMultipliers[exp] * regMult);
    });

    const regionComparison = Object.keys(regionMultipliers).map(reg => {
        return Math.round(baseLine * expMult * regionMultipliers[reg]);
    });

    // Mock distribution (could be enhanced with real DB stats later)
    const distributionData = [
        { range: '<30k', count: 5 },
        { range: '30k-45k', count: 15 },
        { range: '45k-60k', count: 25 },
        { range: '60k-80k', count: 35 },
        { range: '80k-100k', count: 20 },
        { range: '100k+', count: 10 },
    ];

    return {
        median: typicalBase,
        rangeLow,
        rangeHigh,
        experienceTrend,
        regionComparison,
        distributionData,
        userTotal,
    };
}

app.post('/api/submit', async (req, res) => {
    try {
        const db = await getDb();
        const data = req.body;

        const totalPackage = calculateTotalPackage(
            data.baseSalary,
            data.bonus
        );

        await db.execute({
            sql: `INSERT INTO submissions (
        jobTitle, discipline, region, experience, qualification, 
        baseSalary, bonus, totalPackage
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            args: [
                data.jobTitle,
                data.discipline,
                data.region,
                data.experience,
                data.qualification,
                data.baseSalary,
                data.bonus,
                totalPackage,
            ]
        });

        const benchmarks = generateBenchmarks(data, totalPackage);
        res.json(benchmarks);
    } catch (error) {
        console.error('Error submitting data:', error);
        res.status(500).json({ error: 'Failed to submit data' });
    }
});

app.get('/api/benchmarks', async (req, res) => {
    // Placeholder for future aggregate data endpoint
    res.json({ message: 'Benchmarks API' });
});

// Serve static files from the React app
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.static(path.join(__dirname, '../dist')));

// The "catchall" handler: for any request that doesn't
// match one above, send back React's index.html file.
app.get('/:path(.*)', (req, res) => {
    res.sendFile(path.join(__dirname, '../dist/index.html'));
});

initializeDb().then(() => {
    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
    });
});
