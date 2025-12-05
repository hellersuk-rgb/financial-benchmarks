import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import { initializeDb, getDb } from './db.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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

// Hybrid Logic: Seeded + Live Data
async function generateBenchmarks(db, profile, userTotal) {
    let ranges = {};
    let regionalAdj = { scotland: 0, london: 0, southeast: 0 };

    if (profile.jobTitle === 'Claims Handler') {
        // Claims Handler Logic
        ranges = {
            'Domestic Property': { min: 25000, max: 35000 },
            'Commercial Property': { min: 30000, max: 38000 },
            'Major Loss (Property)': { min: 32000, max: 38000 },
            'HNW / Private Clients': { min: 28000, max: 36000 },
            'Liability / Casualty': { min: 30000, max: 42000 },
            'Energy': { min: 40000, max: 50000 },
            'Engineering / Construction': { min: 30000, max: 40000 },
            'Financial Lines': { min: 40000, max: 75000 },
            'Subsidence': { min: 26000, max: 35000 },
            'Forensic Accounting / Business Interruption': { min: 50000, max: 90000 },
            'Building Surveying': { min: 28000, max: 40000 },
            'Other': { min: 25000, max: 40000 }
        };
        regionalAdj = { scotland: -1000, london: 3000, southeast: 1500 };
    } else {
        // Loss Adjuster Logic (Default)
        ranges = {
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
            'Other': { min: 30000, max: 60000 }
        };
        regionalAdj = { scotland: -5000, london: 5500, southeast: 2500 };
    }

    const range = ranges[profile.discipline] || ranges['Other'];

    // 1. Calculate Seeded Median (National)
    // Skewed 40% into range
    let seededMedian = range.min + (range.max - range.min) * 0.4;

    // 2. Get Live Data for this Discipline
    let liveMedian = seededMedian; // Default to seeded
    let submissionCount = 0;

    // Outlier Protection: Ignore submissions > 1.5x the top of the seeded range
    const outlierCutoff = range.max * 1.5;

    try {
        const result = await db.execute({
            sql: `SELECT AVG(baseSalary) as avgBase, COUNT(*) as count FROM submissions WHERE discipline = ? AND baseSalary <= ?`,
            args: [profile.discipline, outlierCutoff]
        });

        if (result.rows && result.rows.length > 0 && result.rows[0].count > 0) {
            const row = result.rows[0];
            submissionCount = row.count;
            // Use the live average as the "Live Median" proxy
            liveMedian = row.avgBase;
        }
    } catch (err) {
        console.error("Error fetching live data:", err);
    }

    // 3. Hybrid Weighting Logic
    // Start shifting towards live data after 5 submissions
    const THRESHOLD_START = 5;

    // Niche roles need fewer submissions to be considered "full market view"
    const nicheDisciplines = [
        'Energy',
        'Major Loss (Property)',
        'Forensic Accounting / Business Interruption',
        'HNW / Private Clients',
        'Engineering / Construction',
        'Financial Lines'
    ];

    // If niche, full weight at 10. If standard, full weight at 50.
    const THRESHOLD_FULL = nicheDisciplines.includes(profile.discipline) ? 10 : 50;

    let liveWeight = 0;
    if (submissionCount > THRESHOLD_START) {
        liveWeight = Math.min((submissionCount - THRESHOLD_START) / (THRESHOLD_FULL - THRESHOLD_START), 1.0);
    }

    // Calculate the "Shift Factor"
    // How much higher/lower is the live data compared to the seeded national median?
    // We apply this ratio to the *specific* user's benchmark (Region/Exp)
    // This preserves the regional/experience curves but shifts the whole level up/down
    const liveRatio = liveMedian / seededMedian;
    const hybridRatio = 1.0 + ((liveRatio - 1.0) * liveWeight);

    // Apply Regional Adjustments to get the User's Seeded Base
    let adjustment = 0;
    if (profile.region === 'Scotland') {
        adjustment = regionalAdj.scotland;
    } else if (profile.region === 'London') {
        adjustment = regionalAdj.london;
    } else if (profile.region === 'South East') {
        adjustment = regionalAdj.southeast;
    }

    // Experience Multipliers
    // Experience Multipliers
    const expMultipliers = {
        '0–2 yrs': 0.90,
        '3–5 yrs': 1.0,
        '6–9 yrs': 1.10,
        '10–14 yrs': 1.15,
        '15+ yrs': 1.25,
    };
    const expMult = expMultipliers[profile.experience] || 1.0;

    // Qualification Multipliers (Cumulative uplifts based on 2025 Market Data)
    const qualMultipliers = {
        'Not yet': 1.0,
        'Cert CILA': 1.02,
        'Dip CILA': 1.05,
        'Adv Dip CILA': 1.10,
        'ACILA': 1.20,
        'FCILA': 1.25
    };
    const qualMult = qualMultipliers[profile.qualification] || 1.0;

    // Calculate Final Typical Base
    const seededTypicalBase = (seededMedian + adjustment) * expMult * qualMult;
    const typicalBase = Math.round(seededTypicalBase * hybridRatio);

    // Ranges are ±15%
    const rangeLow = Math.round(typicalBase * 0.85);
    const rangeHigh = Math.round(typicalBase * 1.15);

    // Fetch qualification counts for locking logic
    let qualCounts = {};
    try {
        const qualResult = await db.execute({
            sql: `SELECT qualification, COUNT(*) as count FROM submissions GROUP BY qualification`,
            args: []
        });
        if (qualResult.rows) {
            qualResult.rows.forEach(row => {
                qualCounts[row.qualification] = row.count;
            });
        }
    } catch (err) {
        console.error("Error fetching qualification counts:", err);
    }

    // Trends for Qualifications (The "Career Path")
    const UNLOCK_THRESHOLD = 5;
    const qualificationTrend = Object.keys(qualMultipliers).map(q => {
        const val = (seededMedian + adjustment) * expMult * qualMultipliers[q];
        const count = qualCounts[q] || 0;
        const isLocked = count < UNLOCK_THRESHOLD;

        return {
            label: q,
            value: isLocked ? null : Math.round(val * hybridRatio),
            isCurrent: q === profile.qualification,
            locked: isLocked,
            count: count,
            threshold: UNLOCK_THRESHOLD
        };
    });

    const regionMultipliers = {
        'London': regionalAdj.london,
        'South East': regionalAdj.southeast,
        'South West': 0,
        'Midlands': 0,
        'North West': 0,
        'North East': 0,
        'Scotland': regionalAdj.scotland,
        'Wales': 0,
        'Northern Ireland': 0,
        'Remote UK': 1000,
    };

    // 4. Charts: Pure Live Data (No Seeded)
    // Only show if we have enough data for the specific breakdown
    const CHART_THRESHOLD = 3;

    let experienceTrend = null;
    let regionComparison = null;

    if (submissionCount >= CHART_THRESHOLD) {
        try {
            // Experience Trend
            const expResult = await db.execute({
                sql: `SELECT experience, AVG(baseSalary) as avgBase FROM submissions WHERE discipline = ? GROUP BY experience`,
                args: [profile.discipline]
            });

            // Map DB results to the fixed order of labels
            const expMap = {};
            expResult.rows.forEach(r => expMap[r.experience] = r.avgBase);

            experienceTrend = Object.keys(expMultipliers).map(exp => {
                return expMap[exp] ? Math.round(expMap[exp]) : null;
            });

            // Region Comparison
            const regResult = await db.execute({
                sql: `SELECT region, AVG(baseSalary) as avgBase FROM submissions WHERE discipline = ? GROUP BY region`,
                args: [profile.discipline]
            });

            const regMap = {};
            regResult.rows.forEach(r => regMap[r.region] = r.avgBase);

            const regionMultipliersKeys = Object.keys(regionMultipliers); // Use existing keys for consistency
            regionComparison = regionMultipliersKeys.map(reg => {
                return regMap[reg] ? Math.round(regMap[reg]) : null;
            });

        } catch (err) {
            console.error("Error fetching chart data:", err);
        }
    }

    return {
        median: typicalBase,
        rangeLow,
        rangeHigh,
        experienceTrend, // Will be null if < threshold
        qualificationTrend,
        regionComparison, // Will be null if < threshold
        userTotal,
        submissionCount,
        isHybrid: liveWeight > 0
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
        console.log(`[DEBUG] Submit: Base=${data.baseSalary}, Bonus=${data.bonus}, Total=${totalPackage}`);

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

        // Pass db to generateBenchmarks
        const benchmarks = await generateBenchmarks(db, data, totalPackage);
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

// Temporary Debug Route to View Data
app.get('/api/debug/view', async (req, res) => {
    try {
        const db = await getDb();
        const result = await db.execute('SELECT * FROM submissions ORDER BY jobTitle, discipline, id DESC');

        // Group by Job Title -> Discipline
        const grouped = {};
        result.rows.forEach(row => {
            if (!grouped[row.jobTitle]) {
                grouped[row.jobTitle] = {};
            }
            if (!grouped[row.jobTitle][row.discipline]) {
                grouped[row.jobTitle][row.discipline] = [];
            }
            grouped[row.jobTitle][row.discipline].push(row);
        });

        res.json({
            totalCount: result.rows.length,
            groupedData: grouped
        });
    } catch (error) {
        console.error('Error viewing data:', error);
        res.status(500).json({ error: 'Failed to retrieve data' });
    }
});

// Temporary Debug Route to Purge Data
app.get('/api/debug/purge', async (req, res) => {
    try {
        const db = await getDb();
        await db.execute('DELETE FROM submissions');
        console.log('[DEBUG] Data purged via API');
        res.json({ message: 'All data purged successfully' });
    } catch (error) {
        console.error('Error purging data:', error);
        res.status(500).json({ error: 'Failed to purge data' });
    }
});

// Serve static files from the React app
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
