import { initializeDb } from '../server/db.js';

async function deleteSuspects() {
    try {
        const db = await initializeDb();

        // IDs to delete
        const ids = [513, 514, 515, 516];
        const placeholders = ids.map(() => '?').join(',');

        console.log(`Deleting IDs: ${ids.join(', ')}...`);

        const result = await db.execute({
            sql: `DELETE FROM submissions WHERE id IN (${placeholders})`,
            args: ids
        });

        console.log(`Deleted ${result.rowsAffected} entries.`);

    } catch (error) {
        console.error('Error:', error);
    }
}

deleteSuspects();
