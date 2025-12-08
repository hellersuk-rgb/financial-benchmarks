import { createClient } from '@libsql/client';
import dotenv from 'dotenv';

dotenv.config();

const url = process.env.TURSO_DATABASE_URL;
const authToken = process.env.TURSO_AUTH_TOKEN;

console.log('Connecting to:', url ? 'Remote Turso' : 'Local File');

const db = createClient({
    url,
    authToken,
});

async function check() {
    try {
        const result = await db.execute('SELECT COUNT(*) as count FROM submissions');
        console.log('Remote Count:', result.rows[0].count);

        const rows = await db.execute('SELECT id, jobTitle, baseSalary FROM submissions LIMIT 3');
        console.log('Sample Remote Data:', rows.rows);
    } catch (err) {
        console.error('Remote connection failed:', err.message);
    }
}

check();
