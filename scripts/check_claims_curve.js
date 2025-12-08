import { initializeDb } from '../server/db.js';

async function checkClaimsCurve() {
    const db = await initializeDb();

    console.log("--- Analyzing Claims Handler Pay Progression ---");

    const result = await db.execute({
        sql: `SELECT experience, AVG(baseSalary) as avg_pay, COUNT(*) as count 
              FROM submissions 
              WHERE jobTitle = 'Claims Handler' 
              GROUP BY experience 
              ORDER BY avg_pay ASC`,
        args: []
    });

    result.rows.forEach(r => {
        console.log(`${r.experience}: £${Math.round(r.avg_pay)} (n=${r.count})`);
    });
}

checkClaimsCurve();
