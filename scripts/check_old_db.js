import { createClient } from '@libsql/client';

async function checkOldDb() {
    const db = createClient({
        url: 'file:./database.sqlite',
    });

    try {
        const result = await db.execute('SELECT COUNT(*) as count FROM submissions');
        console.log('database.sqlite count:', result.rows[0].count);

        if (result.rows[0].count > 0) {
            const rows = await db.execute('SELECT * FROM submissions LIMIT 5');
            console.log('Sample data:', rows.rows);
        }
    } catch (e) {
        console.log('Error reading database.sqlite:', e.message);
    }
}

checkOldDb();
