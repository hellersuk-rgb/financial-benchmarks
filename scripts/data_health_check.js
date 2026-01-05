
import { initializeDb } from '../server/db.js';

async function dataHealthCheck() {
    const db = await initializeDb();
    const result = await db.execute('SELECT * FROM submissions');
    const rows = result.rows;

    console.log(`--- Data Health Check (N=${rows.length}) ---\n`);

    // 1. EXACT DUPLICATES (excluding ID and createdAt)
    const seen = new Map();
    const duplicates = [];

    rows.forEach(row => {
        const key = `${row.jobTitle}|${row.discipline}|${row.region}|${row.experience}|${row.qualification}|${row.baseSalary}|${row.bonus}`;
        if (seen.has(key)) {
            duplicates.push({ original: seen.get(key), duplicate: row });
        } else {
            seen.set(key, row);
        }
    });

    console.log(`Found ${duplicates.length} potential duplicate entries.`);
    if (duplicates.length > 0) {
        duplicates.slice(0, 5).forEach(d => {
            console.log(`  Duplicate of ID ${d.original.id}: ID ${d.duplicate.id} (${d.duplicate.jobTitle}, £${d.duplicate.baseSalary})`);
        });
        if (duplicates.length > 5) console.log(`  ... and ${duplicates.length - 5} more.`);
    }
    console.log('');

    // 2. DISCIPLINE INCONSISTENCIES
    const majorLossProperty = rows.filter(r => r.discipline === 'Major Loss (Property)');
    const majorLoss = rows.filter(r => r.discipline === 'Major Loss');
    if (majorLossProperty.length > 0 && majorLoss.length > 0) {
        console.log(`Inconsistency: Both 'Major Loss' (${majorLoss.length}) and 'Major Loss (Property)' (${majorLossProperty.length}) exist.`);
    }
    console.log('');

    // 3. ANOMALIES / OUTLIERS
    const suspicious = [];
    rows.forEach(row => {
        let reasons = [];
        if (row.baseSalary > 180000) reasons.push(`Very High Salary (£${row.baseSalary})`);
        if (row.baseSalary < 15000) reasons.push(`Very Low Salary (£${row.baseSalary})`);
        if (row.bonus > (row.baseSalary * 1.0)) reasons.push(`Bonus > 100% of Base (£${row.bonus} vs £${row.baseSalary})`);
        if (['0–2 yrs'].includes(row.experience) && row.baseSalary > 85000) reasons.push(`High Salary for 0-2 yrs (£${row.baseSalary})`);

        if (reasons.length > 0) {
            suspicious.push({ id: row.id, reasons, row });
        }
    });

    console.log(`Found ${suspicious.length} suspicious entries.`);
    suspicious.forEach(s => {
        console.log(`  ID ${s.id}: ${s.reasons.join(', ')}`);
        console.log(`     (${s.row.jobTitle} | ${s.row.discipline} | ${s.row.experience})`);
    });
    console.log('');

    // 4. EMPTY/NULL FIELDS
    const missingData = rows.filter(r => !r.jobTitle || !r.discipline || !r.region || r.baseSalary === null);
    console.log(`Found ${missingData.length} entries with missing critical fields.`);
}

dataHealthCheck();
