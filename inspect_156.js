import { getDb } from './server/db.js';

async function inspect() {
    try {
        const db = await getDb();
        const result = await db.execute({
            sql: 'SELECT * FROM submissions WHERE id = ?',
            args: [156]
        });
        console.log("Record 156:", result.rows);
    } catch (e) {
        console.error(e);
    }
}

inspect();
