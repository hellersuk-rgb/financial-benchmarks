
import { initializeDb } from '../server/db.js';

async function inspectIds() {
    const db = await initializeDb();
    const ids = [551, 553];

    console.log(`--- Inspecting ${ids.length} Reported Entries ---`);

    const placeholders = ids.map(() => '?').join(',');
    const result = await db.execute({
        sql: `SELECT * FROM submissions WHERE id IN (${placeholders}) ORDER BY id ASC`,
        args: ids
    });

    if (result.rows.length === 0) {
        console.log("No records found with these IDs.");
        return;
    }

    result.rows.forEach(r => {
        console.log(`ID: ${r.id} | ${r.jobTitle} | ${r.discipline} | ${r.region} | ${r.experience} | Qual: ${r.qualification} | Base: £${r.baseSalary} | Bonus: £${r.bonus} | Total: £${r.totalPackage} | Created: ${r.createdAt}`);
    });

    // Check for IP hash similarity if available
    const ipHashes = [...new Set(result.rows.map(r => r.ipHash))];
    console.log("\nDistinct IP Hashes:", ipHashes);
}

inspectIds();
