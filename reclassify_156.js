import { getDb } from './server/db.js';

async function run() {
    try {
        const db = await getDb();
        console.log("Updating ID 156...");

        await db.execute({
            sql: "UPDATE submissions SET jobTitle = 'Loss Adjuster' WHERE id = ?",
            args: [156]
        });

        // Verify
        const result = await db.execute({
            sql: "SELECT * FROM submissions WHERE id = ?",
            args: [156]
        });

        console.log("Updated Record:", result.rows[0]);
    } catch (e) {
        console.error("Error:", e);
    }
}

run();
