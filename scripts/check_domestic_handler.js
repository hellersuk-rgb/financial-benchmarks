import { initializeDb } from '../server/db.js';

async function checkDomesticHandler() {
    const db = await initializeDb();

    console.log("--- Checking Claims Handler - Domestic Property ---");

    const result = await db.execute({
        sql: `SELECT * FROM submissions WHERE jobTitle = 'Claims Handler' AND discipline = 'Domestic Property'`,
        args: []
    });

    if (result.rows.length === 0) {
        console.log("No live data found.");
        return;
    }

    let total = 0;
    result.rows.forEach(r => {
        total += r.baseSalary;
        console.log(`£${r.baseSalary} [${r.experience}] [${r.region}] (ID: ${r.id})`);
    });

    const average = Math.round(total / result.rows.length);
    console.log(`\nTotal Count: ${result.rows.length}`);
    console.log(`Average: £${average}`);
}

checkDomesticHandler();
