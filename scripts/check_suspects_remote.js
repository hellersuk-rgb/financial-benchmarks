import { initializeDb } from '../server/db.js';

async function check() {
    try {
        const db = await initializeDb();

        // Check suspect IDs
        const ids = [513, 514, 515, 516];
        const placeholders = ids.map(() => '?').join(',');

        console.log(`Checking for IDs: ${ids.join(', ')}...`);

        const result = await db.execute({
            sql: `SELECT * FROM submissions WHERE id IN (${placeholders})`,
            args: ids
        });

        if (result.rows.length > 0) {
            console.log('Suspects found:');
            console.log(JSON.stringify(result.rows, null, 2));
        } else {
            console.log('No entries found for these IDs.');
        }

        // Check recent entries to see where the ID counter is
        const recent = await db.execute('SELECT id, jobTitle, baseSalary FROM submissions ORDER BY id DESC LIMIT 5');
        console.log('Most recent 5 entries:', recent.rows);

    } catch (error) {
        console.error('Error:', error);
    }
}

check();
