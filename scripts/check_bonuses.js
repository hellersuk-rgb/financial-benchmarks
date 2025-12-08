import { initializeDb } from '../server/db.js';

async function checkBonuses() {
    const db = await initializeDb();
    console.log("--- Checking for High Bonuses (>£50k or >100% Base) ---");

    // Query: Bonus > 50k OR Bonus > Base Salary
    const result = await db.execute("SELECT * FROM submissions WHERE bonus > 50000 OR bonus > baseSalary ORDER BY bonus DESC");

    if (result.rows.length === 0) {
        console.log("No massive bonus outliers found.");
    } else {
        result.rows.forEach(r => {
            const ratio = ((r.bonus / r.baseSalary) * 100).toFixed(0);
            console.log(`[CHECK] ID: ${r.id} | Role: ${r.discipline}`);
            console.log(`        Base: £${r.baseSalary} | Bonus: £${r.bonus} (${ratio}%)`);
            console.log("------------------------------------------------");
        });
    }
}

checkBonuses();
