
import { initializeDb } from '../server/db.js';
import fs from 'fs';

// TUNED CONSTANTS (Matching server/index.js)
const DISCIPLINES = [
    'Domestic Property', 'Commercial Property', 'Major Loss', 'HNW / Private Clients',
    'Liability / Casualty', 'Energy', 'Engineering / Construction', 'Financial Lines',
    'Subsidence', 'TPA / Desk', 'Forensic Accounting / Business Interruption', 'Building Surveying'
];
const EXPERIENCE_LEVELS = ['0–2 yrs', '3–5 yrs', '6–9 yrs', '10–14 yrs', '15+ yrs'];

const RANGES = {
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

const EXP_MULTIPLIERS = {
    '0–2 yrs': 0.85, '3–5 yrs': 1.0, '6–9 yrs': 1.15, '10–14 yrs': 1.35, '15+ yrs': 1.60
};

// Mock generateBenchmarks (Reflecting NEW Segmented Logic)
function calculateBenchmark(discipline, experience, globalStats, segmentStats) {
    const range = RANGES[discipline] || { min: 40000, max: 60000 };
    const seededMedian = (range.min + (range.max - range.min) * 0.4);
    const expMult = EXP_MULTIPLIERS[experience] || 1.0;

    const global = globalStats[discipline] || { avgBase: seededMedian, count: 0 };
    const segment = segmentStats[discipline]?.[experience] || { avgBase: 0, count: 0 };

    // Global Weighting
    const THRESHOLD_START = 5;
    const nicheDisciplines = ['Energy', 'Major Loss', 'Forensic Accounting / Business Interruption', 'HNW / Private Clients', 'Engineering / Construction', 'Financial Lines', 'Commercial Property', 'Domestic Property'];
    const THRESHOLD_FULL = nicheDisciplines.includes(discipline) ? 10 : 50;

    let globalWeight = 0;
    if (global.count > THRESHOLD_START) {
        globalWeight = Math.min((global.count - THRESHOLD_START) / (THRESHOLD_FULL - THRESHOLD_START), 1.0);
    }
    const globalRatio = global.avgBase / seededMedian;

    // Segmented Logic
    const SEGMENT_THRESHOLD = 3;
    let finalHybridRatio;

    if (segment.count >= SEGMENT_THRESHOLD) {
        const segRatio = segment.avgBase / (seededMedian * expMult);

        // Dynamic Weighting: As N increases, trust segment more and global discipline ratio less
        let segmentWeight = 0.7; // Default for N=3-4
        if (segment.count >= 10) segmentWeight = 1.0;
        else if (segment.count >= 5) segmentWeight = 0.9;

        finalHybridRatio = (segRatio * segmentWeight) + (globalRatio * (1.0 - segmentWeight));
    } else {
        finalHybridRatio = 1.0 + ((globalRatio - 1.0) * globalWeight);
    }

    const typicalBase = Math.round(seededMedian * expMult * finalHybridRatio);
    return { typicalBase, finalHybridRatio };
}

async function comprehensiveReview() {
    const db = await initializeDb();

    // 1. Fetch Global Discipline Stats
    const discStatsResult = await db.execute(`
        SELECT discipline, AVG(baseSalary) as avgBase, COUNT(*) as count 
        FROM submissions 
        WHERE jobTitle = 'Loss Adjuster' 
        GROUP BY discipline
    `);
    const discStats = {};
    discStatsResult.rows.forEach(r => { discStats[r.discipline] = { avgBase: r.avgBase, count: r.count }; });

    // 2. Fetch Segmented Stats
    const segStatsResult = await db.execute(`
        SELECT discipline, experience, AVG(baseSalary) as avgBase, COUNT(*) as count 
        FROM submissions 
        WHERE jobTitle = 'Loss Adjuster' 
        GROUP BY discipline, experience
    `);
    const segStats = {};
    segStatsResult.rows.forEach(r => {
        if (!segStats[r.discipline]) segStats[r.discipline] = {};
        segStats[r.discipline][r.experience] = { avgBase: r.avgBase, count: r.count };
    });

    let report = "--- FINAL COMPREHENSIVE BENCHMARK REVIEW (SEGMENTED LOGIC) ---\n\n";

    for (const discipline of DISCIPLINES) {
        report += `\n[DISCIPLINE: ${discipline}]\n`;
        report += `  Global Count: ${discStats[discipline]?.count || 0}\n`;
        report += `  Global Avg: £${Math.round(discStats[discipline]?.avgBase || 0)}\n`;
        report += `  --------------------------------------------------\n`;
        report += `  Exp Level    | Base Seed | Hybrid Result | Live Avg (N) | Diff\n`;

        for (const exp of EXPERIENCE_LEVELS) {
            const { typicalBase, finalHybridRatio } = calculateBenchmark(discipline, exp, discStats, segStats);
            const range = RANGES[discipline];
            const baseSeed = Math.round((range.min + (range.max - range.min) * 0.4) * EXP_MULTIPLIERS[exp]);
            const seg = segStats[discipline]?.[exp] || { avgBase: 0, count: 0 };
            const diff = seg.avgBase ? (typicalBase - seg.avgBase) : 0;
            const diffPct = seg.avgBase ? (diff / seg.avgBase * 100).toFixed(1) : "N/A";

            report += `  ${exp.padEnd(12)} | £${baseSeed.toString().padEnd(9)} | £${typicalBase.toString().padEnd(13)} | £${Math.round(seg.avgBase).toString().padEnd(7)} (${seg.count}) | ${diffPct}%\n`;
        }
    }

    fs.writeFileSync('final_benchmark_report.txt', report);
    console.log("Report generated: final_benchmark_report.txt");
    process.exit(0);
}

comprehensiveReview();
