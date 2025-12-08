import { initializeDb } from '../server/db.js';

async function checkBonusViolations() {
    const db = await initializeDb();
    console.log("--- Checking for records where Bonus > Base Salary ---");

    const result = await db.execute("SELECT * FROM submissions WHERE bonus > baseSalary");

    if (result.rows.length === 0) {
        console.log("SAFE: No existing records violate this rule.");
    } else {
        console.log(`WARNING: ${result.rows.length} records found.`);
        result.rows.forEach(r => {
            console.log(`ID: ${r.id} | Base: £${r.baseSalary} | Bonus: £${r.bonus}`);
        });
    }
}

checkBonusViolations();
