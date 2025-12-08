import { initializeDb } from '../server/db.js';

async function deleteOutlier() {
    const db = await initializeDb();

    // 1. Find the record
    console.log("Searching for outliers > £10,000,000...");
    const result = await db.execute("SELECT * FROM submissions WHERE baseSalary > 10000000");

    if (result.rows.length === 0) {
        console.log("No massive outliers found.");
        return;
    }

    const outlier = result.rows[0];
    console.log(`FOUND: ID ${outlier.id} - ${outlier.discipline} - £${outlier.baseSalary}`);

    // 2. Delete it
    console.log(`Deleting ID ${outlier.id}...`);
    await db.execute({
        sql: "DELETE FROM submissions WHERE id = ?",
        args: [outlier.id]
    });

    console.log("Deleted.");

    // 3. Verify Engineering Average now
    const check = await db.execute("SELECT AVG(baseSalary) as avg FROM submissions WHERE discipline = 'Engineering / Construction'");
    console.log(`New Engineering Average: £${Math.round(check.rows[0].avg)}`);
}

deleteOutlier();
