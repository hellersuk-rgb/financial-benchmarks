import { initializeDb } from '../server/db.js';

async function analyzeIds() {
    const db = await initializeDb();
    const ids = [318, 265, 238, 45, 209, 156, 301];

    const placeholders = ids.map(() => '?').join(',');
    const result = await db.execute({
        sql: `SELECT * FROM submissions WHERE id IN (${placeholders}) ORDER BY baseSalary DESC`,
        args: ids
    });

    if (result.rows.length === 0) {
        console.log("None of the requested IDs were found.");
        return;
    }

    console.log(`Found ${result.rows.length} / ${ids.length} records.\n`);

    result.rows.forEach(r => {
        const salary = r.baseSalary;
        const bonus = r.bonus;
        const total = r.totalPackage;
        let flags = [];

        // Simple expert system heuristics
        const ratio = bonus / salary;

        // 1. Bonus Ratio
        if (ratio > 0.5) flags.push("HIGH BONUS RATIO (>50%)");
        if (ratio > 1.0) flags.push("IMPOSSIBLE BONUS (>100%)");

        // 2. Base Salary Thresholds
        if (r.jobTitle === 'Claims Handler' && salary > 60000) flags.push("HIGH HANDLER PAY");
        if (salary > 120000) flags.push("EXEC/DIRECTOR LEVEL PAY");

        // 3. Experience Mismatch
        if (['0–2 yrs', '3–5 yrs'].includes(r.experience) && salary > 70000) {
            flags.push("HIGH PAY FOR JUNIOR/MID");
        }

        console.log(`[ID: ${r.id}] ${r.jobTitle} / ${r.discipline}`);
        console.log(`    Values: Base=£${salary.toLocaleString()}, Bonus=£${bonus.toLocaleString()}, Total=£${total.toLocaleString()}`);
        console.log(`    Profile: ${r.experience}, ${r.qualification}, ${r.region}`);
        if (flags.length > 0) {
            console.log(`    ⚠️  FLAGS: ${flags.join(', ')}`);
        } else {
            console.log(`    ✅ Looks plausible?`);
        }
        console.log('------------------------------------------------');
    });
}

analyzeIds();
