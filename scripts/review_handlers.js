import { initializeDb } from '../server/db.js';

async function reviewHandlers() {
    const db = await initializeDb();

    // Look back 7 days for a broader "recent" view, as specifically asked for Handlers
    const daysBack = 7;
    const pastDate = new Date();
    pastDate.setDate(pastDate.getDate() - daysBack);
    const dateStr = pastDate.toISOString();

    console.log(`Checking for 'Claims Handler' submissions since ${dateStr}...`);

    const result = await db.execute({
        sql: `SELECT * FROM submissions WHERE jobTitle = 'Claims Handler' AND createdAt >= ? ORDER BY createdAt DESC`,
        args: [dateStr]
    });

    if (result.rows.length === 0) {
        console.log("No recent Claims Handler submissions found.");
        return;
    }

    console.log(`Found ${result.rows.length} recent submissions.\n`);

    result.rows.forEach(r => {
        console.log(`[ID: ${r.id}] ${r.createdAt} - ${r.discipline}`);
        console.log(`    Base: £${r.baseSalary}, Bonus: £${r.bonus}, Total: £${r.totalPackage}`);
        console.log(`    Exp: ${r.experience}, Qual: ${r.qualification}, Region: ${r.region}`);

        // Simple heuristic flags
        if (r.baseSalary > 60000) console.log(`    ⚠️  HIGH SALARY FLAG`);
        if (r.bonus > r.baseSalary * 0.3) console.log(`    ⚠️  HIGH BONUS FLAG`);

        console.log('------------------------------------------------');
    });
}

reviewHandlers();
