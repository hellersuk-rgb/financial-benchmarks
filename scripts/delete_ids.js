import { initializeDb } from '../server/db.js';

async function deleteSpecificIds() {
    const db = await initializeDb();
    const ids = [185, 22, 198];

    // 1. View them first (Log what we are deleting)
    console.log("--- Reviewing Records to Delete ---");
    const placeholders = ids.map(() => '?').join(',');
    const result = await db.execute({
        sql: `SELECT * FROM submissions WHERE id IN (${placeholders})`,
        args: ids
    });

    if (result.rows.length === 0) {
        console.log("No records found with these IDs.");
        return;
    }

    result.rows.forEach(r => {
        console.log(`[DELETE TARGET] Rate: £${r.baseSalary}, Role: ${r.discipline}, ID: ${r.id}`);
    });

    // 2. Delete them
    console.log("\nDeleting...");
    await db.execute({
        sql: `DELETE FROM submissions WHERE id IN (${placeholders})`,
        args: ids
    });

    console.log(`Successfully deleted ${result.rows.length} records.`);
}

deleteSpecificIds();
