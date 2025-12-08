import { initializeDb } from '../server/db.js';

async function assessMissing() {
    const db = await initializeDb();
    const ids = [209, 235, 66, 45]; // The ones truncated

    console.log(`--- Assessing Top 4 ---`);

    const placeholders = ids.map(() => '?').join(',');
    const result = await db.execute({
        sql: `SELECT * FROM submissions WHERE id IN (${placeholders}) ORDER BY baseSalary DESC`,
        args: ids
    });

    result.rows.forEach(r => {
        const total = r.baseSalary + r.bonus;
        const ratio = ((r.bonus / r.baseSalary) * 100).toFixed(0);
        console.log(`ID: ${r.id} | ${r.jobTitle} - ${r.discipline} (${r.region})`);
        console.log(`    Exp: ${r.experience} | Qual: ${r.qualification}`);
        console.log(`    Base: £${r.baseSalary.toLocaleString()} | Bonus: £${r.bonus.toLocaleString()} (${ratio}%)`);
        console.log("------------------------------------------------");
    });
}

assessMissing();
