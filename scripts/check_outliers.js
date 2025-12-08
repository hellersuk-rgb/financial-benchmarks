import { initializeDb } from '../server/db.js';

async function checkHighEarners() {
    const db = await initializeDb();

    // 1. Find the 150k+ earners
    console.log("--- High Earners (>£120k) ---");
    const highEarners = await db.execute('SELECT * FROM submissions WHERE baseSalary >= 120000 ORDER BY baseSalary DESC');

    if (highEarners.rows.length === 0) {
        console.log("No earners over £120k found.");
    } else {
        highEarners.rows.forEach(r => {
            console.log(`£${r.baseSalary} - ${r.discipline} (${r.experience})`);
        });
    }

    // 2. Analyze the '15+ yrs' bucket composition
    console.log("\n--- '15+ yrs' Bucket Composition ---");
    const seniors = await db.execute("SELECT discipline, COUNT(*) as count FROM submissions WHERE experience = '15+ yrs' GROUP BY discipline");

    let totalSeniors = 0;
    seniors.rows.forEach(r => totalSeniors += r.count);

    seniors.rows.forEach(r => {
        const pct = ((r.count / totalSeniors) * 100).toFixed(1);
        console.log(`${r.discipline}: ${r.count} (${pct}%)`);
    });
}

checkHighEarners();
