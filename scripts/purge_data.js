import { initializeDb } from '../server/db.js';

async function purgeData() {
    try {
        console.log('Connecting to database...');
        const db = await initializeDb();

        console.log('Purging submissions table...');
        await db.execute('DELETE FROM submissions');

        console.log('Data purged successfully.');
    } catch (error) {
        console.error('Error purging data:', error);
    }
}

purgeData();
