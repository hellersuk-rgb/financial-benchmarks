import { initializeDb } from '../server/db.js';

async function analyzeSpecificImpact() {
    const db = await initializeDb();
    const ids = [66, 325, 236];

    // 1. Fetch the specific "Intruder" data
    const placeholders = ids.map(() => '?').join(',');
    const result = await db.execute({
        sql: `SELECT * FROM submissions WHERE id IN (${placeholders})`,
        args: ids
    });

    if (result.rows.length === 0) {
        console.log("None of the requested IDs were found.");
        return;
    }

    // 2. Ranges (Copied from server/index.js for simulation)
    const getRange = (discipline) => {
        const ranges = {
            'Domestic Property': { min: 28000, max: 40000 },
            'Commercial Property': { min: 28000, max: 50000 },
            'Major Loss (Property)': { min: 45000, max: 75000 },
            'HNW / Private Clients': { min: 35000, max: 60000 },
            // Add others if needed, using defaults for safety
            'Other': { min: 30000, max: 60000 }
        };
        return ranges[discipline] || ranges['Other'];
    };

    console.log(`Analyzing Impact of ${result.rows.length} entries...\n`);

    for (const r of result.rows) {
        console.log(`--- [ID: ${r.id}] ${r.jobTitle} / ${r.discipline} ---`);
        console.log(`    Salary: £${r.baseSalary.toLocaleString()}`);

        const range = getRange(r.discipline);
        const seededMedian = range.min + (range.max - range.min) * 0.4;
        // const outlierCutoff = range.max * 1.5; // Replaced by tiered logic below

        // Check 1: Outlier Block (TIERED LOGIC)
        let safetyMult = 1.5;
        // Mocking experience lookups based on know IDs for simulation
        // ID 66: 15+ yrs, ID 325: 15+ yrs, ID 236: 15+ yrs
        // In real app, we have the row data.
        if (['10–14 yrs', '15+ yrs'].includes(r.experience)) {
            safetyMult = 2.5;
        }
        let outlierCutoff = range.max * safetyMult;

        if (r.baseSalary > outlierCutoff) {
            console.log(`    🔴 STATUS: BLOCKED (Exceeded cutoff of £${outlierCutoff.toLocaleString()})`);
            console.log(`    Impact: 0%`);
            continue;
        }

        // Check 2: Weighting Impact
        // Simulate a "Mature" market (e.g. 50 submissions) to see long term impact
        // vs "New" market (e.g. 10 submissions)
        const simulate = (poolSize, poolAvg) => {
            const newCount = poolSize + 1;
            const newAvg = ((poolAvg * poolSize) + r.baseSalary) / newCount;

            // Weighting
            const THRESHOLD_START = 5;
            const nicheDisciplines = ['Major Loss (Property)', 'Domestic Property', 'Commercial Property'];
            const THRESHOLD_FULL = nicheDisciplines.includes(r.discipline) ? 10 : 50;

            let liveWeight = 0;
            if (newCount > THRESHOLD_START) {
                liveWeight = Math.min((newCount - THRESHOLD_START) / (THRESHOLD_FULL - THRESHOLD_START), 1.0);
            }

            const liveRatio = newAvg / seededMedian;
            const hybridRatio = 1.0 + ((liveRatio - 1.0) * liveWeight);

            return { hybridRatio, val: Math.round(seededMedian * hybridRatio) };
        };

        const scenarioA = simulate(10, seededMedian); // Early stage
        const scenarioB = simulate(50, seededMedian); // Mature stage

        const baseline = Math.round(seededMedian);
        const diffA = scenarioA.val - baseline;
        const diffB = scenarioB.val - baseline;

        console.log(`    🟢 STATUS: ACCEPTED`);
        console.log(`    Baseline Median: £${baseline.toLocaleString()}`);
        console.log(`    Impact (Early Market, N=10): Shifts median by £${diffA.toLocaleString()} (${((diffA / baseline) * 100).toFixed(1)}%)`);
        console.log(`    Impact (Mature Market, N=50): Shifts median by £${diffB.toLocaleString()} (${((diffB / baseline) * 100).toFixed(1)}%)`);
    }
}

analyzeSpecificImpact();
