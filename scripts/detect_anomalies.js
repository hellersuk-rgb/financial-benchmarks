import { initializeDb } from '../server/db.js';

async function detectAnomalies() {
    const db = await initializeDb();

    // Look back 3 days
    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
    const dateStr = threeDaysAgo.toISOString();

    console.log(`Checking for submissions since ${dateStr}...`);

    const result = await db.execute({
        sql: `SELECT * FROM submissions WHERE createdAt >= ? ORDER BY createdAt DESC`,
        args: [dateStr]
    });

    if (result.rows.length === 0) {
        console.log("No recent submissions found.");
        return;
    }

    console.log(`Found ${result.rows.length} recent submissions.\n`);

    const suspicious = [];

    result.rows.forEach(row => {
        let reasons = [];

        // Check 1: Extremely High Salary
        if (row.baseSalary > 150000) {
            reasons.push(`High Base Salary (£${row.baseSalary})`);
        }

        // Check 2: High Bonus Ratio (> 50% of base)
        if (row.bonus > (row.baseSalary * 0.5)) {
            reasons.push(`High Bonus (£${row.bonus} vs Base £${row.baseSalary})`);
        }

        // Check 3: Short tenure but high salary (e.g. 0-2 yrs > 60k)
        if (['0–2 yrs', '3–5 yrs'].includes(row.experience) && row.baseSalary > 80000) {
            reasons.push(`High Salary for Experience (${row.experience}: £${row.baseSalary})`);
        }

        // Check 4: Suspicious text patterns (not much free text, but just in case)

        if (reasons.length > 0) {
            suspicious.push({ row, reasons });
        }
    });

    console.log("--- SUSPICIOUS ENTRIES ---");
    suspicious.forEach(item => {
        const r = item.row;
        console.log(`[ID: ${r.id}] ${r.createdAt} - ${r.jobTitle} / ${r.discipline}`);
        console.log(`    Values: Base=£${r.baseSalary}, Bonus=£${r.bonus}, Exp=${r.experience}, Qual=${r.qualification}`);
        console.log(`    Reasons: ${item.reasons.join(', ')}`);
        console.log('------------------------------------------------');
    });

    console.log(`\nTotal Suspicious: ${suspicious.length} / ${result.rows.length} inspected.`);
}

detectAnomalies();
