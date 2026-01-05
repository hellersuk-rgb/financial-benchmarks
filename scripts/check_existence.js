import { initializeDb } from '../server/db.js';

async function checkExistence() {
    const db = await initializeDb();
    console.log("Checking for ID 318...");

    // Check local file path resolution just in case
    console.log("Process CWD:", process.cwd());

    const result = await db.execute({
        sql: `SELECT * FROM submissions WHERE id = ?`,
        args: [318]
    });

    if (result.rows.length === 0) {
        console.log("✅ ID 318 NOT FOUND in database.");
    } else {
        console.log("❌ ID 319 STILL EXISTS in database.");
        console.log(result.rows[0]);
    }
}

checkExistence();
