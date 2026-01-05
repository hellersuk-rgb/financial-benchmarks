
import { initializeDb } from '../server/db.js';
const db = await initializeDb();
const result = await db.execute('SELECT DISTINCT jobTitle FROM submissions');
console.log(result.rows.map(row => row.jobTitle));
process.exit(0);
