
import { initializeDb } from '../server/db.js';
const db = await initializeDb();

const discipline = 'Liability / Casualty';
const jobTitle = 'Loss Adjuster';
const rangeMax = 58000;
const safetyMult = 1.5; // for juniors, but seniors use 2.5
// wait, the server uses profile.experience to determine safetyMult
// Let's check for both

async function analyze() {
    console.log(`--- Analyzing Discipline: ${discipline} ---`);

    // Total count
    const total = await db.execute({
        sql: "SELECT COUNT(*) as count, AVG(baseSalary) as avgBase FROM submissions WHERE discipline = ? AND jobTitle = ?",
        args: [discipline, jobTitle]
    });
    console.log(`Total Submissions: ${total.rows[0].count}`);
    console.log(`Global Avg Salary: £${Math.round(total.rows[0].avgBase)}`);

    // Distribution
    const dist = await db.execute({
        sql: "SELECT baseSalary, experience, id FROM submissions WHERE discipline = ? AND jobTitle = ? ORDER BY baseSalary DESC",
        args: [discipline, jobTitle]
    });
    console.log("\nTop 10 salaries:");
    dist.rows.slice(0, 10).forEach(r => {
        console.log(`  ID ${r.id}: £${r.baseSalary} (${r.experience})`);
    });

    // Check outliers logic
    const highExpMult = 2.5;
    const outlierCutoff = rangeMax * highExpMult; // 58000 * 2.5 = 145000

    const regBreakdown = await db.execute({
        sql: "SELECT region, AVG(baseSalary) as avgBase, COUNT(*) as count FROM submissions WHERE discipline = ? AND jobTitle = ? GROUP BY region ORDER BY count DESC",
        args: [discipline, jobTitle]
    });
    console.log("\nRegional Breakdown:");
    regBreakdown.rows.forEach(r => {
        console.log(`  ${r.region}: £${Math.round(r.avgBase)} (n=${r.count})`);
    });

    process.exit(0);
}

analyze();
