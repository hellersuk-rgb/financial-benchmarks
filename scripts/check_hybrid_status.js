import { initializeDb } from '../server/db.js';
import fs from 'fs';

async function checkDistribution() {
    const db = await initializeDb();
    let output = "--- Hybrid Logic Status ---\n";
    output += "Thresholds: Standard = 50, Niche = 10\n\n";

    // 1. Total Count
    const totalResult = await db.execute('SELECT COUNT(*) as count FROM submissions');
    const total = totalResult.rows[0].count;
    output += `Total Submissions: ${total}\n\n`;

    // 2. Count by Discipline
    const distResult = await db.execute(`
        SELECT discipline, COUNT(*) as count 
        FROM submissions 
        GROUP BY discipline 
        ORDER BY count DESC
    `);

    const nicheDisciplines = [
        'Energy', 'Major Loss (Property)', 'Forensic Accounting / Business Interruption',
        'HNW / Private Clients', 'Engineering / Construction', 'Financial Lines',
        'Commercial Property', 'Domestic Property'
    ];

    for (const row of distResult.rows) {
        const isNiche = nicheDisciplines.includes(row.discipline);
        const threshold = isNiche ? 10 : 50;
        const count = row.count;

        let percentage = 0;
        if (count > 5) {
            percentage = Math.min((count - 5) / (threshold - 5), 1.0) * 100;
        }

        const status = percentage >= 100 ? "FULLY LIVE (100%)" : `Hybrid (${percentage.toFixed(1)}% Live)`;

        output += `[${row.discipline}]\n`;
        output += `  Count: ${count}\n`;
        output += `  Type: ${isNiche ? 'Niche' : 'Standard'}\n`;
        output += `  Status: ${status}\n`;
        output += "--------------------------------\n";
    }

    fs.writeFileSync('hybrid_status.txt', output);
    console.log("Analysis written to hybrid_status.txt");
}

checkDistribution();
