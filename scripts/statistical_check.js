import { initializeDb } from '../server/db.js';

async function statisticalAnalysis() {
    const db = await initializeDb();
    const result = await db.execute('SELECT * FROM submissions');
    const rows = result.rows;

    // 1. Calculate Baselines per Discipline (approximated by average of all data, or low-exp data)
    // To normalize, we first find the "Average Salary" for each Discipline to use as a denominator.
    const disciplineAvgs = {};
    const disciplineCounts = {};

    for (const r of rows) {
        if (!disciplineAvgs[r.discipline]) { disciplineAvgs[r.discipline] = 0; disciplineCounts[r.discipline] = 0; }
        disciplineAvgs[r.discipline] += r.baseSalary;
        disciplineCounts[r.discipline]++;
    }

    Object.keys(disciplineAvgs).forEach(d => {
        disciplineAvgs[d] = disciplineAvgs[d] / disciplineCounts[d];
    });

    console.log("--- Statistical Normalization Analysis ---");
    console.log("(Isolating the impact of Experience by removing Discipline wage differences)\n");

    // 2. Calculate Normalized Ratios for each user
    // Ratio = UserSalary / DisciplineAverage
    // This tells us: "Is this person paid more or less than their peer group?"
    const normalizedRows = rows.map(r => ({
        ...r,
        normRatio: r.baseSalary / (disciplineAvgs[r.discipline] || 1)
    }));

    // 3. Group by Experience and calculate the average Uplift
    const expGroups = {};
    for (const r of normalizedRows) {
        if (!expGroups[r.experience]) expGroups[r.experience] = [];
        expGroups[r.experience].push(r.normRatio);
    }

    // We treat "0-2 yrs" or "3-5 yrs" as the baseline (1.0x) relative to the group
    // Let's see the raw ratios first
    const expResults = {};
    Object.keys(expGroups).forEach(exp => {
        const avg = expGroups[exp].reduce((a, b) => a + b, 0) / expGroups[exp].length;
        expResults[exp] = avg;
    });

    // normalize to the lowest bucket found
    const lowestKey = '0–2 yrs';
    const lowestVal = expResults[lowestKey] || 1.0;

    console.log("[Pure Experience Coefficients]");
    console.log("If '0-2 Years' is 1.0x, then:");
    Object.keys(expResults).sort().forEach(exp => {
        const ratio = expResults[exp] / lowestVal; // relative to entry level
        console.log(`  ${exp}: ${ratio.toFixed(2)}x (n=${expGroups[exp].length})`);
    });

}

statisticalAnalysis();
