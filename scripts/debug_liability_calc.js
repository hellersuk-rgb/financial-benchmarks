
import { initializeDb } from '../server/db.js';

async function debugCalc() {
    const db = await initializeDb();
    const profile = {
        jobTitle: 'Loss Adjuster',
        discipline: 'Liability / Casualty',
        experience: '10–14 yrs',
        qualification: 'Dip CILA',
        region: 'North West'
    };

    console.log("--- DEBUGGING LIABILITY CALC ---");

    const range = { min: 34000, max: 55000 };
    const seededMedian = range.min + (range.max - range.min) * 0.4;
    console.log(`seededMedian: ${seededMedian}`);

    const expMult = 1.35;
    const qualMult = 1.06;
    const adjustment = 0;

    const safetyMult = 2.5;
    const outlierCutoff = range.max * safetyMult;

    // 1. Global stats
    const globalRes = await db.execute({
        sql: `SELECT AVG(baseSalary) as avgBase, COUNT(*) as count FROM submissions WHERE discipline = ? AND jobTitle = ? AND baseSalary <= ?`,
        args: [profile.discipline, profile.jobTitle, outlierCutoff]
    });
    const globalAvg = globalRes.rows[0].avgBase;
    const globalCount = globalRes.rows[0].count;
    console.log(`Global Avg: ${globalAvg}, Count: ${globalCount}`);

    const globalWeight = 1.0; // Over 10
    const globalRatio = globalAvg / seededMedian;
    console.log(`globalRatio: ${globalRatio}`);

    // 2. Segment stats
    const segRes = await db.execute({
        sql: `SELECT AVG(baseSalary) as avgBase, COUNT(*) as count FROM submissions WHERE discipline = ? AND jobTitle = ? AND experience = ? AND baseSalary <= ?`,
        args: [profile.discipline, profile.jobTitle, profile.experience, outlierCutoff]
    });
    const segAvg = segRes.rows[0].avgBase;
    const segCount = segRes.rows[0].count;
    console.log(`Segment Avg: ${segAvg}, Count: ${segCount}`);

    const segRatio = segAvg / (seededMedian * expMult);
    console.log(`segRatio: ${segRatio}`);

    let segmentWeight = (segCount >= 10) ? 1.0 : (segCount >= 5 ? 0.9 : 0.7);
    console.log(`segmentWeight: ${segmentWeight}`);

    const finalHybridRatio = (segRatio * segmentWeight) + (globalRatio * (1.0 - segmentWeight));
    console.log(`finalHybridRatio: ${finalHybridRatio}`);

    const typicalBase = Math.round((seededMedian + adjustment) * expMult * qualMult * finalHybridRatio);
    console.log(`\nTypical Base: £${typicalBase.toLocaleString()}`);

    process.exit(0);
}

debugCalc();
