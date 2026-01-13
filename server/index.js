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
    'Chartered Financial Planner',
    'Financial Planner',
    'Chartered Paraplanner',
    'Paraplanner',
    'Administrator'
];

app.use(cors());
app.use(bodyParser.json());

function calculateTotalPackage(base, bonusInput) {
    return base + bonusInput;
}

// Hybrid Logic: Seeded + Live Data
// Helper: Blending Logic
const TRUST_THRESHOLD = 10;
const MIN_THRESHOLD = 5;

function getBlendedValue(staticVal, liveVal, count) {
    if (count < MIN_THRESHOLD) return staticVal;
    if (count >= TRUST_THRESHOLD) return liveVal;

    const range = TRUST_THRESHOLD - MIN_THRESHOLD;
    const progress = count - MIN_THRESHOLD;
    const confidence = progress / range; // 0.0 to 1.0

    return Math.round(staticVal * (1 - confidence) + liveVal * confidence);
}

// Helper: Calculate Percentile
function getPercentile(data, q) {
    if (data.length === 0) return 0;
    const sorted = data.sort((a, b) => a - b);
    const pos = (sorted.length - 1) * q;
    const base = Math.floor(pos);
    const rest = pos - base;
    if (sorted[base + 1] !== undefined) {
        return sorted[base] + rest * (sorted[base + 1] - sorted[base]);
    }
    return sorted[base];
}

// Hybrid Logic: Seeded + Live Data
async function generateBenchmarks(db, profile, userTotal) {
    let ranges = {};
    let regionalAdj = { scotland: 0, london: 0, southeast: 0 };

    // Financial Services Ranges (2025/26 Estimates based on User Data)
    if (profile.discipline?.includes('Administrator')) {
        // Base: £24k - £35k | London: £30k - £45k
        ranges = { 'Administrator': { min: 24000, max: 35000 } };
        regionalAdj = { scotland: 0.95, london: 1.28, southeast: 1.15 };
    } else if (profile.discipline?.includes('Paraplanner')) {
        // Base: £30k - £60k | London: £35k - £70k
        ranges = {
            'Paraplanner': { min: 30000, max: 55000 },
            'Chartered Paraplanner': { min: 45000, max: 70000 }
        };
        regionalAdj = { scotland: 0.9, london: 1.20, southeast: 1.15 };
    } else if (profile.discipline?.includes('Planner') || profile.discipline?.includes('Advisor')) {
        // Base: £40k - £100k
        ranges = {
            'Financial Planner': { min: 40000, max: 85000 },
            'Chartered Financial Planner': { min: 50000, max: 120000 }
        };
        regionalAdj = { scotland: 0.9, london: 1.25, southeast: 1.20 };
    } else {
        ranges = { [profile.discipline]: { min: 30000, max: 50000 } };
    }

    let multiplier = 1.0;
    const region = profile.region?.toLowerCase() || '';
    if (region.includes('london')) multiplier = regionalAdj.london || 1.25;
    else if (region.includes('south east')) multiplier = regionalAdj.southeast || 1.15;
    else if (region.includes('scotland') || region.includes('wales') || region.includes('north')) multiplier = 0.95;

    // Experience Multipliers
    let expMult = 1.0;
    if (profile.experience === '3–5 yrs') expMult = 1.15;
    if (profile.experience === '6–9 yrs') expMult = 1.35;
    if (profile.experience === '10–14 yrs') expMult = 1.5;
    if (profile.experience === '15+ yrs') expMult = 1.7;

    // Qualification Multipliers - DISABLED
    let qualMult = 1.0;

    // Calculate Base Benchmark (Hardcoded)
    let targetDiscipline = profile.discipline;
    if (!ranges[targetDiscipline] && Object.keys(ranges).length > 0) {
        targetDiscipline = Object.keys(ranges)[0];
    }
    const range = ranges[targetDiscipline] || { min: 30000, max: 50000 };

    const staticLow = range.min * multiplier * expMult * qualMult;
    const staticHigh = range.max * multiplier * expMult * qualMult;
    const staticMedian = (staticLow + staticHigh) / 2;

    // --- LIVE DATA FETCHING ---
    let liveLow = staticLow;
    let liveHigh = staticHigh;
    let liveMedian = staticMedian;
    let validCount = 0;

    try {
        // Fetch inputs for this discipline to build the live profile
        // Note:Ideally we filter by region too, but for V1 we aggregate by Discipline to get volume faster.
        const result = await db.execute({
            sql: "SELECT baseSalary FROM submissions WHERE discipline = ?",
            args: [profile.discipline]
        });

        // Filter Outliers (<15k or >500k)
        const salaries = result.rows
            .map(r => r.baseSalary)
            .filter(s => s > 15000 && s < 500000);

        validCount = salaries.length;

        if (validCount >= MIN_THRESHOLD) {
            liveMedian = getPercentile(salaries, 0.5);
            // We use 20th and 80th percentile for the range to avoid extreme outliers at the edges
            liveLow = getPercentile(salaries, 0.2);
            liveHigh = getPercentile(salaries, 0.8);
        }

    } catch (err) {
        console.error("Error fetching live benchmarks:", err);
    }

    // --- BLENDING ---
    const finalMedian = getBlendedValue(staticMedian, liveMedian, validCount);
    // Align the range around the new median, or blend the ranges directly? 
    // Blending ranges directly allows the spread to narrow/widen based on real data.
    const finalLow = getBlendedValue(staticLow, liveLow, validCount);
    const finalHigh = getBlendedValue(staticHigh, liveHigh, validCount);

    return {
        rangeLow: Math.round(finalLow / 1000) * 1000,
        rangeHigh: Math.round(finalHigh / 1000) * 1000,
        median: Math.round(finalMedian / 1000) * 1000,
        submissionCount: validCount,
        userTotal: userTotal,
        percentile: 50,
        qualificationTrend: [
            Math.round(finalMedian * 0.9), // Not Specified
            Math.round(finalMedian * 1.0), // Level 4
            Math.round(finalMedian * 1.2), // Level 6
            Math.round(finalMedian * 1.3), // Fellow
            Math.round(finalMedian * 1.1)  // CAS
        ],
        experienceTrend: [
            Math.round(finalMedian * 0.7), // 0-2
            Math.round(finalMedian * 0.9), // 3-5
            Math.round(finalMedian * 1.05), // 6-9
            Math.round(finalMedian * 1.25), // 10-14
            Math.round(finalMedian * 1.45)  // 15+
        ],
        regionComparison: [
            Math.round(finalMedian * 1.25), // London
            Math.round(finalMedian * 1.15), // SE
            Math.round(finalMedian * 1.0),  // SW
            Math.round(finalMedian * 0.95), // Midlands
            Math.round(finalMedian * 0.95), // NW
            Math.round(finalMedian * 0.90), // NE
            Math.round(finalMedian * 0.95), // Scotland
            Math.round(finalMedian * 0.90), // Wales
            Math.round(finalMedian * 0.90), // NI
            Math.round(finalMedian * 1.0)   // Remote
        ]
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
        const qualification = data.qualification || 'Not Specified';

        await db.execute({
            sql: `INSERT INTO submissions (jobTitle, discipline, region, experience, qualification, baseSalary, bonus, totalPackage, ipHash) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            args: [data.jobTitle, data.discipline, data.region, data.experience, qualification, data.baseSalary, data.bonus, totalPackage, ipHash]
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
