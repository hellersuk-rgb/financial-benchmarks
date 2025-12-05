import { initializeDb } from '../server/db.js';

async function checkCount() {
    try {
        const db = await initializeDb();
        const result = await db.execute('SELECT COUNT(*) as count FROM submissions');
        console.log('Submission count:', result.rows[0].count);
    } catch (error) {
        console.error('Error checking count:', error);
    }
}

checkCount();
