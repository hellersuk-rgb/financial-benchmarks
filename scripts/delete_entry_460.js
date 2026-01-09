import { initializeDb } from '../server/db.js';

async function deleteEntry() {
    try {
        const db = await initializeDb();
        const id = 460;

        console.log(`Deleting entry ${id}...`);

        const result = await db.execute({
            sql: `DELETE FROM submissions WHERE id = ?`,
            args: [id]
        });

        console.log(`Deleted ${result.rowsAffected} entries.`);

    } catch (error) {
        console.error('Error:', error);
    }
}

deleteEntry();
