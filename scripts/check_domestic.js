import { initializeDb } from '../server/db.js';

async function checkDomesticData() {
    const db = await initializeDb();
    const result = await db.execute("SELECT baseSalary, experience, qualification FROM submissions WHERE discipline = 'Domestic Property' ORDER BY baseSalary ASC");

    console.log("--- Domestic Property Submissions ---");
    let sum = 0;
    result.rows.forEach(r => {
        console.log(`£${r.baseSalary} (${r.experience}, ${r.qualification})`);
        sum += r.baseSalary;
    });

    const count = result.rows.length;
    const avg = sum / count;
    console.log(`\nCount: ${count}`);
    console.log(`Average: £${Math.round(avg)}`);
}

checkDomesticData();
