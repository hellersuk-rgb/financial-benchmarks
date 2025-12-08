import { initializeDb } from '../server/db.js';
import fs from 'fs';

const expMultipliers = {
    '0–2 yrs': 0.90,
    '3–5 yrs': 1.0,
    '6–9 yrs': 1.10,
    '10–14 yrs': 1.15,
    '15+ yrs': 1.25,
};

const qualMultipliers = {
    'Not yet': 1.0,
    'Cert CILA': 1.02,
    'Dip CILA': 1.05,
    'Adv Dip CILA': 1.10,
    'ACILA': 1.20,
    'FCILA': 1.25
};

async function analyze() {
    const db = await initializeDb();
    let output = "--- Multiplier Analysis: Predicted vs Actual ---\n";

    // 1. Calculate Average Base Salary for "Standard" profile (3-5 yrs, Not yet/Cert) as a baseline
    const result = await db.execute(`SELECT * FROM submissions`);
    const rows = result.rows;

    const baseLineRows = rows.filter(r => r.experience === '3–5 yrs');
    if (baseLineRows.length === 0) {
        output += "Not enough data for baseline (3-5 yrs).\n";
        fs.writeFileSync('analysis_results.txt', output);
        console.log(output);
        return;
    }

    // Calculate average salary per Experience bucket
    output += "\n[Experience Analysis]\n";
    for (const exp of Object.keys(expMultipliers)) {
        const bucket = rows.filter(r => r.experience === exp);
        if (bucket.length === 0) {
            output += `  ${exp}: No data\n`;
            continue;
        }

        const avg = bucket.reduce((sum, r) => sum + r.baseSalary, 0) / bucket.length;
        const baselineAvg = baseLineRows.reduce((sum, r) => sum + r.baseSalary, 0) / baseLineRows.length;
        const relativeToBaseline = avg / baselineAvg;

        output += `  ${exp}:\n`;
        output += `    Predicted Multiplier: ${expMultipliers[exp]}\n`;
        output += `    Actual Avg Salary: £${Math.round(avg)}\n`;
        output += `    Observed Uplift (vs 3-5yrs): ${relativeToBaseline.toFixed(2)}x\n`;

        if (Math.abs(relativeToBaseline - expMultipliers[exp]) > 0.1) {
            output += `    -> DISCREPANCY: Model expects ${expMultipliers[exp]}, Reality is ${relativeToBaseline.toFixed(2)}\n`;
        }
    }

    // Calculate average salary per Qualification bucket
    output += "\n[Qualification Analysis]\n";
    for (const qual of Object.keys(qualMultipliers)) {
        const bucket = rows.filter(r => r.qualification === qual);
        if (bucket.length === 0) {
            output += `  ${qual}: No data\n`;
            continue;
        }

        const avg = bucket.reduce((sum, r) => sum + r.baseSalary, 0) / bucket.length;
        // Compare to "Not yet" if possible, else global average
        const notYetBucket = rows.filter(r => r.qualification === 'Not yet');
        const baselineAvg = notYetBucket.length > 0
            ? notYetBucket.reduce((sum, r) => sum + r.baseSalary, 0) / notYetBucket.length
            : 30000; // fallback

        const relativeToBaseline = avg / baselineAvg;

        output += `  ${qual}:\n`;
        output += `    Predicted Multiplier: ${qualMultipliers[qual]}\n`;
        output += `    Actual Avg Salary: £${Math.round(avg)}\n`;
        output += `    Observed Uplift (vs 'Not yet'): ${relativeToBaseline.toFixed(2)}x\n`;

        if (Math.abs(relativeToBaseline - qualMultipliers[qual]) > 0.1) {
            output += `    -> DISCREPANCY: Model expects ${qualMultipliers[qual]}, Reality is ${relativeToBaseline.toFixed(2)}\n`;
        }
    }

    fs.writeFileSync('analysis_results.txt', output);
    console.log("Analysis complete. Written to analysis_results.txt");
}

analyze();
