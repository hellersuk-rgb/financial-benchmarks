import { initializeDb } from '../server/db.js';
import fs from 'fs';

async function fullAnalysis() {
    const db = await initializeDb();
    let output = "--- DATA ANALYSIS (N=136) ---\n\n";

    // 1. TOTAL COUNT
    const totalRes = await db.execute('SELECT COUNT(*) as count FROM submissions');
    const total = totalRes.rows[0].count;
    output += `Total Submissions: ${total}\n\n`;

    // 2. DISCIPLINE BREAKDOWN & LIVE STATUS
    const nicheDisciplines = [
        'Energy', 'Major Loss (Property)', 'Forensic Accounting / Business Interruption',
        'HNW / Private Clients', 'Engineering / Construction', 'Financial Lines',
        'Commercial Property', 'Domestic Property' // Added recently
    ];

    output += "--- Discipline Maturity ---\n";
    const distRes = await db.execute(`
        SELECT discipline, COUNT(*) as count, AVG(baseSalary) as avgPay 
        FROM submissions GROUP BY discipline ORDER BY count DESC
    `);

    let fullyLiveCount = 0;

    distRes.rows.forEach(r => {
        const isNiche = nicheDisciplines.includes(r.discipline);
        const threshold = isNiche ? 10 : 50;
        const pct = Math.min((r.count > 5 ? (r.count - 5) / (threshold - 5) : 0), 1.0) * 100;
        const status = pct >= 100 ? "FULLY LIVE" : `${pct.toFixed(0)}% Hybrid`;
        if (pct >= 100) fullyLiveCount++;

        output += `[${r.discipline}]\n`;
        output += `  Count: ${r.count} (${status})\n`;
        output += `  Avg Salary: £${Math.round(r.avgPay)}\n`;
        output += `  Threshold: ${threshold}\n\n`;
    });

    // 3. MULTIPLIER CHECK (Normalized)
    // Are the 15+ year people still earning 1.6x?
    output += "--- Experience Multiplier Check ---\n";
    const allRows = await db.execute('SELECT baseSalary, experience, discipline FROM submissions');

    // Calculate discipline averages for normalization
    const discAvgs = {};
    const discCounts = {};
    allRows.rows.forEach(r => {
        if (!discAvgs[r.discipline]) { discAvgs[r.discipline] = 0; discCounts[r.discipline] = 0; }
        discAvgs[r.discipline] += r.baseSalary;
        discCounts[r.discipline]++;
    });
    Object.keys(discAvgs).forEach(k => discAvgs[k] /= discCounts[k]);

    // Calculate Ratios
    const expRatios = {};
    const expCounts = {};

    allRows.rows.forEach(r => {
        const norm = r.baseSalary / (discAvgs[r.discipline] || 1);
        if (!expRatios[r.experience]) { expRatios[r.experience] = 0; expCounts[r.experience] = 0; }
        expRatios[r.experience] += norm;
        expCounts[r.experience]++;
    });

    // Normalize to '0-2 yrs' baseline
    const baseline = (expRatios['0–2 yrs'] / expCounts['0–2 yrs']) || 1.0;

    Object.keys(expRatios).sort().forEach(k => {
        const rawAvg = expRatios[k] / expCounts[k];
        const multiplier = rawAvg / baseline;
        output += `${k}: ${multiplier.toFixed(2)}x (n=${expCounts[k]})\n`;
    });

    // 4. TOP EARNERS (New Outliers?)
    output += "\n--- Top 5 Earners ---\n";
    const topRes = await db.execute('SELECT jobTitle, discipline, baseSalary, experience FROM submissions ORDER BY baseSalary DESC LIMIT 5');
    topRes.rows.forEach(r => {
        output += `£${r.baseSalary} - ${r.discipline} (${r.experience})\n`;
    });

    fs.writeFileSync('full_analysis_136.txt', output);
    console.log("Analysis written to full_analysis_136.txt");
}

fullAnalysis();
