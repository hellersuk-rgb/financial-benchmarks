import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import { initializeDb, getDb } from './db.js';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import crypto from 'crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;

const VALID_DISCIPLINES = [
    'Domestic Property',
    'Commercial Property',
    'Major Loss',
    'HNW / Private Clients',
    'Liability / Casualty',
    'Energy',
    'Engineering / Construction',
    'Financial Lines',
    'Subsidence',
    'TPA / Desk',
    'Forensic Accounting / Business Interruption',
    'Building Surveying'
];

app.use(cors());
app.use(bodyParser.json());

function calculateTotalPackage(base, bonusInput) {
    return base + bonusInput;
}

// Hybrid Logic: Seeded + Live Data
async function generateBenchmarks(db, profile, userTotal) {
    let ranges = {};
    let regionalAdj = { scotland: 0, london: 0, southeast: 0 };

    if (profile.jobTitle === 'Claims Handler') {
        ranges = {
            'Domestic Property': { min: 25000, max: 35000 },
            'Commercial Property': { min: 30000, max: 38000 },
            'Major Loss': { min: 32000, max: 38000 },
            'HNW / Private Clients': { min: 28000, max: 36000 },
            'Liability / Casualty': { min: 30000, max: 42000 },
            'Energy': { min: 40000, max: 50000 },
            'Engineering / Construction': { min: 30000, max: 40000 },
            'Financial Lines': { min: 40000, max: 75000 },
            'Subsidence': { min: 26000, max: 35000 },
            'Forensic Accounting / Business Interruption': { min: 50000, max: 90000 },
            'Building Surveying': { min: 28000, max: 40000 }
        };
        regionalAdj = { scotland: -1000, london: 3000, southeast: 1500 };
    } else {
        ranges = {
            'Domestic Property': { min: 26000, max: 38000 },
            'Commercial Property': { min: 28000, max: 45000 },
            'Major Loss': { min: 42000, max: 65000 },
            'HNW / Private Clients': { min: 35000, max: 60000 },
            'Liability / Casualty': { min: 34000, max: 55000 },
            'Energy': { min: 45000, max: 110000 },
            'Engineering / Construction': { min: 50000, max: 90000 },
            'Financial Lines': { min: 50000, max: 90000 },
            'Subsidence': { min: 35000, max: 55000 },
            'TPA / Desk': { min: 24000, max: 40000 },
            'Forensic Accounting / Business Interruption': { min: 50000, max: 90000 },
            'Building Surveying': { min: 50000, max: 80000 }
        };
        regionalAdj = { scotland: -5000, london: 5500, southeast: 2500 };
    }

    const range = ranges[profile.discipline];
    if (!range) throw new Error(`Invalid discipline: ${profile.discipline}`);

    const seededMedian = range.min + (range.max - range.min) * 0.4;
    let submissionCount = 0;
    let liveMedian = seededMedian;

    let safetyMult = (['10–14 yrs', '15+ yrs'].includes(profile.experience)) ? 2.5 : 1.5;
    const outlierCutoff = range.max * safetyMult;

    // 1. Fetch Global Live Data
    try {
        const result = await db.execute({
            sql: `SELECT AVG(baseSalary) as avgBase, COUNT(*) as count FROM submissions WHERE discipline = ? AND jobTitle = ? AND baseSalary <= ?`,
            args: [profile.discipline, profile.jobTitle, outlierCutoff]
        });
        if (result.rows && result.rows[0].count > 0) {
            submissionCount = result.rows[0].count;
            liveMedian = result.rows[0].avgBase;
        }
    } catch (err) { console.error("Global live data fetch error:", err); }

    // 2. Define Multipliers
    let adjustment = 0;
    if (profile.region === 'Scotland') adjustment = regionalAdj.scotland;
    else if (profile.region === 'London') adjustment = regionalAdj.london;
    else if (profile.region === 'South East') adjustment = regionalAdj.southeast;

    let expMultipliers = (profile.jobTitle === 'Claims Handler') ?
        { '0–2 yrs': 0.95, '3–5 yrs': 1.0, '6–9 yrs': 1.15, '10–14 yrs': 1.25, '15+ yrs': 1.35 } :
        { '0–2 yrs': 0.85, '3–5 yrs': 1.0, '6–9 yrs': 1.15, '10–14 yrs': 1.35, '15+ yrs': 1.60 };
    const expMult = expMultipliers[profile.experience] || 1.0;

    let qualMultipliers = (profile.jobTitle === 'Claims Handler') ?
        { 'Not yet': 1.0, 'Cert CILA': 1.02, 'Dip CILA': 1.04, 'Adv Dip CILA': 1.06, 'ACILA': 1.10, 'FCILA': 1.15 } :
        { 'Not yet': 1.0, 'Cert CILA': 1.03, 'Dip CILA': 1.06, 'Adv Dip CILA': 1.10, 'ACILA': 1.18, 'FCILA': 1.25 };
    const qualMult = qualMultipliers[profile.qualification] || 1.0;

    // 3. Hybrid Scaling
    const THRESHOLD_START = 5;
    const nicheDisciplines = ['Energy', 'Major Loss', 'Forensic Accounting / Business Interruption', 'HNW / Private Clients', 'Engineering / Construction', 'Financial Lines', 'Commercial Property', 'Domestic Property'];
    const THRESHOLD_FULL = nicheDisciplines.includes(profile.discipline) ? 10 : 50;

    let globalWeight = 0;
    if (submissionCount > THRESHOLD_START) {
        globalWeight = Math.min((submissionCount - THRESHOLD_START) / (THRESHOLD_FULL - THRESHOLD_START), 1.0);
    }
    const globalRatio = liveMedian / seededMedian;

    let finalHybridRatio;
    const SEGMENT_THRESHOLD = 3;
    try {
        // Fetch full rows to calculate "Actual vs Expected" ratio (normalizing each row's qualification)
        const segResult = await db.execute({
            sql: `SELECT baseSalary, qualification FROM submissions WHERE discipline = ? AND jobTitle = ? AND experience = ? AND baseSalary <= ?`,
            args: [profile.discipline, profile.jobTitle, profile.experience, outlierCutoff]
        });

        const rows = segResult.rows || [];
        const segCount = rows.length;

        if (segCount >= SEGMENT_THRESHOLD) {
            let totalActual = 0;
            let totalExpected = 0;

            rows.forEach(row => {
                totalActual += row.baseSalary;
                // Calculate expected value for this specific row based on its qualification
                const rowQualMult = qualMultipliers[row.qualification] || 1.0;
                // Expected = Standard Base for this Experience Level * Qualification Multiplier
                totalExpected += (seededMedian * expMult * rowQualMult);
            });

            // Ratio is Total Actual / Total 'Book Price'
            const segRatio = totalExpected > 0 ? (totalActual / totalExpected) : 1.0;

            // Global Dynamic Weighting: As N increases, trust segment more and global discipline ratio less
            let segmentWeight = 0.7; // Default for N=1-4
            if (segCount >= 10) segmentWeight = 1.0; // "Full Scientific Truth" (Accuracy focus)
            else if (segCount >= 5) segmentWeight = 0.9; // (Accuracy pivot)

            finalHybridRatio = (segRatio * segmentWeight) + (globalRatio * (1.0 - segmentWeight));
            // console.log(`[HYBRID] Segmented Scaling (N=${segCount}, weight=${segmentWeight}): ${finalHybridRatio.toFixed(2)}`);
        } else {
            // Fall back to global discipline shift
            finalHybridRatio = 1.0 + ((globalRatio - 1.0) * globalWeight);
        }
    } catch (err) {
        console.error("Segment fetch error:", err);
        finalHybridRatio = 1.0 + ((globalRatio - 1.0) * globalWeight);
    }

    const typicalBase = Math.round((seededMedian + adjustment) * expMult * qualMult * finalHybridRatio);
    const rangeLow = Math.round(typicalBase * 0.85);
    const rangeHigh = Math.round(typicalBase * 1.15);

    // 4. Charts/Trends (Profile-Normalized Projections)
    // We isolate the "market factor" from the user's specific multipliers to project other scenarios cleanly.
    const baseMarketValue = (seededMedian + adjustment) * finalHybridRatio;

    // Projection 1: Experience Curve (Using user's current qualification & region)
    const experienceTrend = Object.values(expMultipliers).map(m => Math.round(baseMarketValue * m * qualMult));

    // Projection 2: CILA Qualification Impact (Using user's current experience & region)
    const qualificationTrend = Object.values(qualMultipliers).map(m => Math.round(baseMarketValue * m * expMult));


    // Projection 3: Regional Comparison (Projected for user's Role & Experience)
    const regionalAdjMap = {
        'London': 5500, 'South East': 2500, 'South West': 0, 'Midlands': -1000,
        'North West': -1500, 'North East': -2000, 'Scotland': -5000, 'Wales': -2500,
        'Northern Ireland': -3000, 'Remote UK': 0
    };
    const regionComparison = Object.keys(regionalAdjMap).map(reg => {
        const regAdj = regionalAdjMap[reg] || 0;
        return Math.round((seededMedian + regAdj) * expMult * qualMult * finalHybridRatio);
    });

    return {
        median: typicalBase,
        rangeLow,
        rangeHigh,
        experienceTrend,
        qualificationTrend,
        regionComparison,
        userTotal,
        submissionCount,
        isHybrid: globalWeight > 0 || Math.abs(finalHybridRatio - 1.0) > 0.01
    };
}

app.post('/api/submit', async (req, res) => {
    try {
        const db = await getDb();
        const data = req.body;
        const ip = req.ip || req.connection.remoteAddress;
        const ipHash = crypto.createHash('sha256').update(ip).digest('hex');

        if (!VALID_DISCIPLINES.includes(data.discipline)) {
            return res.status(400).json({ error: "Invalid discipline selected." });
        }

        if (!global.rateLimitMap) global.rateLimitMap = new Map();
        const lastSubmission = global.rateLimitMap.get(ip);
        const ONE_HOUR = 60 * 60 * 1000;
        const isLocalhost = ip === '::1' || ip === '127.0.0.1';

        if (lastSubmission && (Date.now() - lastSubmission) < ONE_HOUR && !isLocalhost) {
            return res.status(429).json({ error: "One submission per hour allowed." });
        }

        if (Number(data.bonus) > Number(data.baseSalary)) {
            return res.status(400).json({ error: "Bonus cannot exceed Base Salary." });
        }

        global.rateLimitMap.set(ip, Date.now());

        const totalPackage = calculateTotalPackage(data.baseSalary, data.bonus);
        await db.execute({
            sql: `INSERT INTO submissions (jobTitle, discipline, region, experience, qualification, baseSalary, bonus, totalPackage, ipHash) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            args: [data.jobTitle, data.discipline, data.region, data.experience, data.qualification, data.baseSalary, data.bonus, totalPackage, ipHash]
        });

        const benchmarks = await generateBenchmarks(db, data, totalPackage);
        performBackup(db);
        res.json(benchmarks);
    } catch (error) {
        console.error('=== ERROR SUBMITTING ===');
        console.error('Error message:', error.message);
        console.error('Error stack:', error.stack);
        console.error('Request body:', req.body);
        console.error('========================');
        res.status(500).json({ error: 'Failed to submit data' });
    }
});

app.get('/api/benchmarks', async (req, res) => res.json({ message: 'Benchmarks API' }));

app.get('/api/debug/view', async (req, res) => {
    try {
        const { sort = 'date', order = 'desc' } = req.query;
        const db = await getDb();
        let sortColumn = sort === 'date' ? 'createdAt' : (sort === 'base' ? 'baseSalary' : 'totalPackage');
        const sql = `SELECT * FROM submissions ORDER BY jobTitle, discipline, ${sortColumn} ${order === 'asc' ? 'ASC' : 'DESC'}`;
        const result = await db.execute(sql);
        const grouped = {};
        result.rows.forEach(row => {
            if (!grouped[row.jobTitle]) grouped[row.jobTitle] = {};
            if (!grouped[row.jobTitle][row.discipline]) grouped[row.jobTitle][row.discipline] = [];
            grouped[row.jobTitle][row.discipline].push(row);
        });
        res.json({ totalCount: result.rows.length, groupedData: grouped });
    } catch (error) { res.status(500).json({ error: 'Failed to retrieve data' }); }
});

const BACKUP_DIR = path.join(__dirname, '../backups');
if (!fs.existsSync(BACKUP_DIR)) fs.mkdirSync(BACKUP_DIR);

async function performBackup(db) {
    try {
        const result = await db.execute('SELECT * FROM submissions');
        fs.writeFileSync(path.join(BACKUP_DIR, 'latest_backup.json'), JSON.stringify({ timestamp: new Date().toISOString(), count: result.rows.length, data: result.rows }, null, 2));
    } catch (err) { console.error("Backup failed:", err); }
}

app.use(express.static(path.join(__dirname, '../dist')));
app.get(/.*/, (req, res) => {
    const indexPath = path.join(__dirname, '../dist/index.html');
    if (fs.existsSync(indexPath)) res.send(fs.readFileSync(indexPath, 'utf8'));
    else res.status(404).send('Client build missing');
});

initializeDb().then(() => {
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
});
