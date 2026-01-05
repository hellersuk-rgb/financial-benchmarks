
import { initializeDb, getDb } from '../server/db.js';

async function verifyDuplication() {
    await initializeDb();
    const db = await getDb();

    console.log("Checking for duplicate Major Loss disciplines...");

    try {
        const result = await db.execute('SELECT DISTINCT discipline FROM submissions');
        const disciplines = result.rows.map(r => r.discipline);
        console.log("Distinct Disciplines found:", disciplines);

        const majorLossVariants = disciplines.filter(d => d.toLowerCase().includes('major loss'));
        console.log("Major Loss variants:", majorLossVariants);

        if (majorLossVariants.length > 1) {
            console.log("DUPLICATION CONFIRMED");

            for (const variant of majorLossVariants) {
                const countResult = await db.execute({
                    sql: 'SELECT COUNT(*) as count FROM submissions WHERE discipline = ?',
                    args: [variant]
                });
                console.log(`${variant}: ${countResult.rows[0].count} submissions`);
            }
        } else {
            console.log("No duplication found in 'submissions' table.");
        }

    } catch (err) {
        console.error("Error querying database:", err);
    }
}

verifyDuplication();
