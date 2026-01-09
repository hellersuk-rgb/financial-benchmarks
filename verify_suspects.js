import { createClient } from '@libsql/client';
import dotenv from 'dotenv';
import fs from 'fs';

dotenv.config();

async function checkDb(path) {
    if (!fs.existsSync(path)) {
        console.log(`DB not found: ${path}`);
        return;
    }
    console.log(`\nChecking ${path}...`);
    const db = createClient({ url: `file:${path}` });

    try {
        const ids = [513, 514, 515, 516];
        const placeholders = ids.map(() => '?').join(',');

        // Check suspect IDs
        const result = await db.execute({
            sql: `SELECT * FROM submissions WHERE id IN (${placeholders})`,
            args: ids
        });
        console.log('Suspects found:', result.rows);

        // Check max ID
        const maxRes = await db.execute('SELECT MAX(id) as maxId, COUNT(*) as count FROM submissions');
        console.log('Stats:', maxRes.rows[0]);

        // Show last 5
        const last5 = await db.execute('SELECT id, jobTitle, baseSalary FROM submissions ORDER BY id DESC LIMIT 5');
        console.log('Last 5 entries:', last5.rows);

    } catch (e) {
        console.error('Error:', e.message);
    }
}

async function main() {
    await checkDb('./database_v2.sqlite');
    await checkDb('./database.sqlite');
}

main();
