
function testOutlierImpact(role, discipline, existingAvg, existingCount, intruderSalary) {
    console.log(`\n--- Scenario: ${role} / ${discipline} ---`);
    console.log(`Initial State: ${existingCount} submissions averaging £${existingAvg.toLocaleString()}`);
    console.log(`Intruder Submission: £${intruderSalary.toLocaleString()}`);

    // 1. Define Ranges (Simplified from server/index.js)
    let range = { min: 28000, max: 40000 };
    if (discipline === 'Major Loss (Property)') range = { min: 45000, max: 75000 };

    // 2. Outlier Logic
    const outlierCutoff = range.max * 1.5;
    console.log(`Outlier Cutoff: £${outlierCutoff.toLocaleString()} (1.5x Max)`);

    if (intruderSalary > outlierCutoff) {
        console.log(`[BLOCKED] Intruder salary £${intruderSalary} exceeds cutoff. Excluded.`);
        console.log(`Result: No change to benchmark.`);
        return;
    }

    // 3. New Live Average
    const newCount = existingCount + 1;
    const newAvg = ((existingAvg * existingCount) + intruderSalary) / newCount;

    // 4. Seeded Median Logic
    const seededMedian = range.min + (range.max - range.min) * 0.4;

    // 5. Weighting Logic
    const THRESHOLD_START = 5;
    const nicheDisciplines = ['Major Loss (Property)', 'Domestic Property'];
    const THRESHOLD_FULL = nicheDisciplines.includes(discipline) ? 10 : 50;

    let liveWeight = 0;
    if (newCount > THRESHOLD_START) {
        liveWeight = Math.min((newCount - THRESHOLD_START) / (THRESHOLD_FULL - THRESHOLD_START), 1.0);
    }

    // 6. Hybrid Ratio
    const liveRatio = newAvg / seededMedian;
    const hybridRatio = 1.0 + ((liveRatio - 1.0) * liveWeight);

    // 7. Impact on Typical User (e.g. Base 30k)
    const exampleBase = 30000;
    const beforeVal = Math.round(exampleBase * (1.0 + ((existingAvg / seededMedian - 1.0) * liveWeight))); // Approx
    const afterVal = Math.round(exampleBase * hybridRatio);
    const diff = afterVal - beforeVal;

    console.log(`[ACCEPTED] Intruder included.`);
    console.log(`  New Live Avg: £${Math.round(newAvg).toLocaleString()} (was £${existingAvg.toLocaleString()})`);
    console.log(`  Live Weight: ${(liveWeight * 100).toFixed(1)}%`);
    console.log(`  Hybrid Shift: ${(hybridRatio).toFixed(3)}x`);
    console.log(`  Impact on typical £30k adjuster: £${afterVal.toLocaleString()} (Change: ${diff > 0 ? '+' : ''}£${diff.toLocaleString()})`);
}

// Scenario 1: Domestic Property (Low Band) - High value survivor
// Range 28-40k. Cutoff 60k.
// Existing: 20 subs at 33k.
// Intruder: £55k (High but valid)
testOutlierImpact('Loss Adjuster', 'Domestic Property', 33000, 20, 55000);

// Scenario 2: Domestic Property - Massive fake
// Intruder: £100k
testOutlierImpact('Loss Adjuster', 'Domestic Property', 33000, 20, 100000);

// Scenario 3: Major Loss (High Band) - Massive fake
// Range 45-75k. Cutoff 112.5k.
// Existing: 10 subs at 60k.
// Intruder: £150k (Fake director)
testOutlierImpact('Loss Adjuster', 'Major Loss (Property)', 60000, 10, 150000);
