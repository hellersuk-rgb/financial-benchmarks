import { initializeDb } from '../server/db.js';

async function assessEntries() {
    const db = await initializeDb();
    const ids = [27, 45, 194, 209, 220, 235, 66, 236, 37];

    console.log(`--- Assessing ${ids.length} Suspicious Entries ---`);

    const placeholders = ids.map(() => '?').join(',');
    const result = await db.execute({
        sql: `SELECT * FROM submissions WHERE id IN (${placeholders}) ORDER BY baseSalary DESC`,
        args: ids
    });

    if (result.rows.length === 0) {
        console.log("No records found with these IDs.");
        return;
    }

    result.rows.forEach(r => {
        const total = r.baseSalary + r.bonus;
        const ratio = ((r.bonus / r.baseSalary) * 100).toFixed(0);
        console.log(`ID: ${r.id} | ${r.jobTitle} - ${r.discipline} (${r.region})`);
        console.log(`    Exp: ${r.experience} | Qual: ${r.qualification}`);
        console.log(`    Base: £${r.baseSalary.toLocaleString()} | Bonus: £${r.bonus.toLocaleString()} (${ratio}%)`);
        console.log(`    Total: £${total.toLocaleString()}`);
        console.log("------------------------------------------------");
    });
}

assessEntries();
