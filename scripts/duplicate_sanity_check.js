
import { initializeDb } from '../server/db.js';

async function sanityCheck() {
    const db = await initializeDb();

    console.log("--- Running Sanity Check for Duplicates ---");

    // Identical submissions from same IP
    const query = `
        SELECT ipHash, jobTitle, discipline, region, experience, baseSalary, bonus, COUNT(*) as count, MIN(id) as first_id, MAX(id) as last_id
        FROM submissions
        GROUP BY ipHash, jobTitle, discipline, region, experience, baseSalary, bonus
        HAVING count > 1
        ORDER BY count DESC
    `;

    const result = await db.execute(query);

    if (result.rows.length === 0) {
        console.log("No further duplicate patterns found.");
        return;
    }

    console.log(`Found ${result.rows.length} duplicate patterns:`);
    result.rows.forEach(r => {
        console.log(`Pattern: ${r.jobTitle} | ${r.discipline} | ${r.region} | £${r.baseSalary}`);
        const ipDisplay = r.ipHash ? `${r.ipHash.substring(0, 10)}...` : 'N/A (Seeded)';
        console.log(`    Count: ${r.count} | IDs Range: ${r.first_id} - ${r.last_id} | IP: ${ipDisplay}`);
        console.log("------------------------------------------------");
    });
}

sanityCheck();
