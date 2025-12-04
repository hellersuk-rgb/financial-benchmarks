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
    // Base ranges by discipline (National Average)
    const disciplineRanges = {
        'Domestic Property': { min: 28000, max: 40000 },
        'Commercial Property': { min: 32000, max: 55000 },
        'Major Loss (Property)': { min: 55000, max: 90000 },
        'HNW / Private Clients': { min: 40000, max: 70000 },
        'Liability / Casualty': { min: 35000, max: 60000 },
        'Energy': { min: 55000, max: 120000 },
        'Engineering / Construction': { min: 50000, max: 90000 },
        'Financial Lines': { min: 50000, max: 90000 },
        'Subsidence': { min: 45000, max: 60000 },
        'Forensic Accounting / Business Interruption': { min: 50000, max: 90000 },
        'Building Surveying': { min: 50000, max: 80000 },
        'Other': { min: 30000, max: 60000 } // Fallback
    };

    const range = disciplineRanges[profile.discipline] || disciplineRanges['Other'];

    // Calculate median for the discipline (National)
    let baseMedian = (range.min + range.max) / 2;

    // Regional Adjustments
    // Scotland: -5k
    // London: +5.5k (avg of 5-6k)
    // Rest: Median
    let regionalAdjustment = 0;
    if (profile.region === 'Scotland') {
        regionalAdjustment = -5000;
    } else if (profile.region === 'London') {
        regionalAdjustment = 5500;
    } else if (profile.region === 'South East') {
        // Keeping slight premium for SE as per previous logic, but less than London
        regionalAdjustment = 2500;
    }

    // Experience Multipliers (applied to the adjusted median)
    const expMultipliers = {
        '0–2 yrs': 0.85, // Entry level
        '3–5 yrs': 1.0,  // Mid level (Benchmark)
        '6–9 yrs': 1.15,
        '10–14 yrs': 1.3,
        '15+ yrs': 1.5,
    };
    const expMult = expMultipliers[profile.experience] || 1.0;

    // Calculate final typical base
    const typicalBase = Math.round((baseMedian + regionalAdjustment) * expMult);

    // Ranges are ±15% of the calculated typical base
    const rangeLow = Math.round(typicalBase * 0.85);
    const rangeHigh = Math.round(typicalBase * 1.15);

    // Trends for charts
    const experienceTrend = Object.keys(expMultipliers).map(exp => {
        return Math.round((baseMedian + regionalAdjustment) * expMultipliers[exp]);
    });

    const regionMultipliers = {
        'London': 5500,
        'South East': 2500,
        'South West': 0,
        'Midlands': 0,
        'North West': 0,
        'North East': 0,
        'Scotland': -5000,
        'Wales': 0,
        'Northern Ireland': 0,
        'Remote UK': 1000,
    };

    const regionComparison = Object.keys(regionMultipliers).map(reg => {
        return Math.round((baseMedian + regionMultipliers[reg]) * expMult);
    });

    // Mock distribution based on the new typical base
    const distributionData = [
        { range: '<30k', count: typicalBase < 35000 ? 25 : 5 },
        { range: '30k-45k', count: typicalBase >= 30000 && typicalBase < 50000 ? 35 : 15 },
        { range: '45k-60k', count: typicalBase >= 45000 && typicalBase < 65000 ? 30 : 20 },
        { range: '60k-80k', count: typicalBase >= 60000 && typicalBase < 85000 ? 25 : 15 },
        { range: '80k-100k', count: typicalBase >= 80000 ? 20 : 10 },
        { range: '100k+', count: typicalBase > 95000 ? 15 : 5 },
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
app.get(/.*/, (req, res) => {
    res.sendFile(path.join(__dirname, '../dist/index.html'));
});

initializeDb().then(() => {
    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
    });
});
