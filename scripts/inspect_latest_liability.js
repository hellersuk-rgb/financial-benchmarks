
import { initializeDb } from '../server/db.js';
const db = await initializeDb();
const result = await db.execute("SELECT * FROM submissions WHERE discipline = 'Liability / Casualty' ORDER BY id DESC LIMIT 1");
console.log(JSON.stringify(result.rows[0], null, 2));
process.exit(0);
