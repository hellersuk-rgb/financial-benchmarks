import { initializeDb } from '../server/db.js';

async function deleteFinalBatch() {
    const db = await initializeDb();
    const ids = [37, 220, 235];

    console.log("--- Deleting Agreed Outliers ---");
    ids.forEach(id => console.log(`Deleting ID: ${id}`));

    const placeholders = ids.map(() => '?').join(',');
    await db.execute({
        sql: `DELETE FROM submissions WHERE id IN (${placeholders})`,
        args: ids
    });

    console.log(`Successfully deleted ${ids.length} records.`);
}

deleteFinalBatch();
