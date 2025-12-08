import { createClient } from '@libsql/client';
import dotenv from 'dotenv';

dotenv.config();

const db = createClient({
    url: process.env.TURSO_DATABASE_URL,
    authToken: process.env.TURSO_AUTH_TOKEN,
});

async function dump() {
    try {
        const result = await db.execute('SELECT * FROM submissions');
        console.log('Remote Data:', JSON.stringify(result.rows, null, 2));
    } catch (err) {
        console.error(err);
    }
}

dump();
