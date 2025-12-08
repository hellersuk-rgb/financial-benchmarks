import { initializeDb } from '../server/db.js';

// Replicate Seeded Logic from server/index.js
const seededRanges = {
    'Domestic Property': { min: 28000, max: 40000 },
    'Commercial Property': { min: 32000, max: 55000 },
    'Major Loss (Property)': { min: 55000, max: 90000 },
    'Energy': { min: 55000, max: 120000 },
    'Liability / Casualty': { min: 35000, max: 60000 }
};

async function analyze() {
    const db = await initializeDb();

    console.log("--- Benchmark Analysis: Seeded vs Live ---");

    for (const [discipline, range] of Object.entries(seededRanges)) {
        // Calculate Seeded Median (40% skew)
        const seededMedian = range.min + (range.max - range.min) * 0.4;

        // Fetch Live Data
        const result = await db.execute({
            sql: `SELECT AVG(baseSalary) as avgBase, COUNT(*) as count FROM submissions WHERE discipline = ? AND jobTitle = 'Loss Adjuster'`,
            args: [discipline]
        });

        const liveData = result.rows[0];
        const liveAvg = liveData.avgBase || 0;
        const count = liveData.count;

        const diff = liveAvg - seededMedian;
        const diffPercent = ((diff / seededMedian) * 100).toFixed(1);

        console.log(`\nDiscipline: ${discipline}`);
        console.log(`  Seeded Range: £${range.min} - £${range.max}`);
        console.log(`  Seeded Median: £${seededMedian}`);
        console.log(`  Live Average (${count} subs): £${Math.round(liveAvg)}`);
        console.log(`  Difference: ${diff > 0 ? '+' : ''}£${Math.round(diff)} (${diffPercent}%)`);

        if (count > 0 && Math.abs(diff) > 5000) {
            console.log(`  -> SIGNIFICANT SKEW detected.`);
        }
    }
}

analyze();
