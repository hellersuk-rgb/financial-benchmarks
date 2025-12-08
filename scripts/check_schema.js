import { initializeDb } from '../server/db.js';

async function checkSchema() {
    const db = await initializeDb();
    console.log("--- Checking Schema ---");
    const result = await db.execute("PRAGMA table_info(submissions)");
    result.rows.forEach(r => {
        console.log(`${r.cid}: ${r.name} (${r.type})`);
    });
}
checkSchema();
