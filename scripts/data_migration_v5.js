
import { initializeDb } from '../server/db.js';
import fs from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';

async function migrateAndCleanup() {
    const db = await initializeDb();

    // 1. Backup
    const dbPath = './database_v2.sqlite';
    if (fs.existsSync(dbPath)) {
        fs.copyFileSync(dbPath, `${dbPath}.bak_${Date.now()}`);
        console.log("Database backup created.");
    }

    // 2. Schema Migration: Add ipHash
    console.log("Running schema migration...");
    try {
        await db.execute('ALTER TABLE submissions ADD COLUMN ipHash TEXT');
        console.log("Column 'ipHash' added successfully.");
    } catch (e) {
        if (e.message.includes('duplicate column')) {
            console.log("'ipHash' column already exists.");
        } else {
            console.error("Migration error:", e.message);
        }
    }

    // 3. Cleanup: Duplicates (Identical data + within 24 hours)
    console.log("Analyzing for duplicates (Same Data + 24hr window)...");
    const result = await db.execute('SELECT * FROM submissions ORDER BY createdAt ASC');
    const rows = result.rows;
    const toDelete = [];
    const seen = new Map();

    rows.forEach(row => {
        const key = `${row.jobTitle}|${row.discipline}|${row.region}|${row.experience}|${row.qualification}|${row.baseSalary}|${row.bonus}`;
        // createdAt format: 2024-12-04 11:21:40
        const time = new Date(row.createdAt).getTime();

        if (seen.has(key)) {
            const lastTime = seen.get(key);
            if (time - lastTime < 24 * 60 * 60 * 1000) {
                toDelete.push(row.id);
                console.log(`  Flagging Duplicate: ID ${row.id} (matches previous entry within 24h)`);
            } else {
                seen.set(key, time);
            }
        } else {
            seen.set(key, time);
        }
    });

    if (toDelete.length > 0) {
        console.log(`Deleting ${toDelete.length} duplicates...`);
        for (const id of toDelete) {
            await db.execute({ sql: 'DELETE FROM submissions WHERE id = ?', args: [id] });
        }
    } else {
        console.log("No proximity-based duplicates found.");
    }

    // 4. Cleanup: Anomalies
    console.log("Removing known anomalies...");
    const del161 = await db.execute('DELETE FROM submissions WHERE id = 161');
    if (del161.rowsAffected > 0) console.log("  Successfully removed Entry 161 (£0 salary).");

    // 5. Cleanup: Category Merges
    console.log("Merging categories...");
    await db.execute("UPDATE submissions SET discipline = 'Major Loss' WHERE discipline = 'Major Loss (Property)'");
    console.log("  Merged 'Major Loss (Property)' into 'Major Loss'.");

    await db.execute("UPDATE submissions SET discipline = 'Domestic Property' WHERE discipline = 'Other'");
    console.log("  Redirected 'Other' to 'Domestic Property'.");

    console.log("\nCleanup Complete.");
    process.exit(0);
}

migrateAndCleanup();
