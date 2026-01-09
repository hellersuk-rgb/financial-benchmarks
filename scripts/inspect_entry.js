import { initializeDb } from '../server/db.js';

async function inspect() {
    try {
        const db = await initializeDb();
        const id = 267;

        console.log(`Checking entry ${id}...`);

        const result = await db.execute({
            sql: `SELECT * FROM submissions WHERE id = ?`,
            args: [id]
        });

        if (result.rows.length > 0) {
            console.log('Entry found:');
            console.log(JSON.stringify(result.rows[0], null, 2));
        } else {
            console.log(`Entry ${id} not found.`);
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

inspect();
