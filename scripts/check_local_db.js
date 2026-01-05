import { createClient } from '@libsql/client';

async function checkLocalDb() {
    console.log("Checking LOCAL FILE database_v2.sqlite explicitly...");

    // Explicitly use current directory path relative to script execution
    const db = createClient({
        url: 'file:database.sqlite',
    });

    try {
        const result = await db.execute({
            sql: `SELECT * FROM submissions WHERE id = ?`,
            args: [319]
        });

        if (result.rows.length === 0) {
            console.log("✅ ID 319 NOT FOUND in local database_v2.sqlite.");
        } else {
            console.log("❌ ID 319 FOUND in local database_v2.sqlite!");
            console.log(result.rows[0]);
        }
    } catch (err) {
        console.error("Error checking local DB:", err);
    }
}

checkLocalDb();
