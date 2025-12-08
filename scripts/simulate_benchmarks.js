import { initializeDb } from '../server/db.js';
import fs from 'fs';

// --- DUPLICATE LOGIC FROM server/index.js ---
function calculateBenchmark(profile) {
    let ranges = {};
    let regionalAdj = { scotland: 0, london: 0, southeast: 0 };

    // Hardcoping the Seeded Ranges from Server for simulation
    if (profile.jobTitle === 'Claims Handler') {
        ranges = {
            'Domestic Property': { min: 25000, max: 35000 },
            'Commercial Property': { min: 30000, max: 38000 },
            'Major Loss (Property)': { min: 32000, max: 38000 },
            'HNW / Private Clients': { min: 28000, max: 36000 },
            'Liability / Casualty': { min: 30000, max: 42000 },
            'Energy': { min: 40000, max: 50000 },
            'Engineering / Construction': { min: 30000, max: 40000 },
            'Financial Lines': { min: 40000, max: 75000 },
            'Subsidence': { min: 26000, max: 35000 },
            'Forensic Accounting / Business Interruption': { min: 50000, max: 90000 },
            'Building Surveying': { min: 28000, max: 40000 },
            'Other': { min: 25000, max: 40000 }
        };
        regionalAdj = { scotland: -1000, london: 3000, southeast: 1500 };
    } else {
        ranges = {
            'Domestic Property': { min: 28000, max: 40000 },
            'Commercial Property': { min: 28000, max: 50000 },
            'Major Loss (Property)': { min: 45000, max: 75000 },
            'HNW / Private Clients': { min: 35000, max: 60000 },
            'Liability / Casualty': { min: 35000, max: 60000 },
            'Energy': { min: 55000, max: 120000 },
            'Engineering / Construction': { min: 50000, max: 90000 },
            'Financial Lines': { min: 50000, max: 90000 },
            'Subsidence': { min: 45000, max: 60000 },
            'Forensic Accounting / Business Interruption': { min: 50000, max: 90000 },
            'Building Surveying': { min: 50000, max: 80000 },
            'Other': { min: 30000, max: 60000 }
        };
        regionalAdj = { scotland: -5000, london: 5500, southeast: 2500 };
    }

    const range = ranges[profile.discipline] || ranges['Other'];
    let seededMedian = range.min + (range.max - range.min) * 0.4;

    // NOTE: Simulating "SEEDED ONLY" logic first to see the pure model output
    // ignoring hybrid live data for a moment to check the "Math"

    // Region
    let adjustment = 0;
    if (profile.region === 'Scotland') adjustment = regionalAdj.scotland;
    else if (profile.region === 'London') adjustment = regionalAdj.london;
    else if (profile.region === 'South East') adjustment = regionalAdj.southeast;

    // Multipliers
    const expMultipliers = {
        '0–2 yrs': 0.90,
        '3–5 yrs': 1.0,
        '6–9 yrs': 1.25,
        '10–14 yrs': 1.45,
        '15+ yrs': 1.60,
    };
    const expMult = expMultipliers[profile.experience] || 1.0;

    const qualMultipliers = {
        'Not yet': 1.0,
        'Cert CILA': 1.05,
        'Dip CILA': 1.10,
        'Adv Dip CILA': 1.15,
        'ACILA': 1.25,
        'FCILA': 1.40
    };
    const qualMult = qualMultipliers[profile.qualification] || 1.0;

    // Calc
    const result = (seededMedian + adjustment) * expMult * qualMult;
    return Math.round(result);
}

async function simulate() {
    const db = await initializeDb();
    const result = await db.execute('SELECT * FROM submissions LIMIT 20');
    let output = "--- Benchmark Simulation (Result vs Reality) ---\n";

    for (const user of result.rows) {
        const predicted = calculateBenchmark(user);
        const diff = predicted - user.baseSalary;
        const diffPct = ((diff / user.baseSalary) * 100).toFixed(1);

        output += `\nUser #${user.id}: ${user.jobTitle} / ${user.discipline} / ${user.experience} / ${user.qualification}\n`;
        output += `  Actual Salary: £${user.baseSalary}\n`;
        output += `  Model (Seeded) Predict: £${predicted}\n`;
        output += `  Gap: ${diff > 0 ? '+' : ''}£${diff} (${diffPct}%)\n`;

        if (Math.abs(diffPct) > 20) {
            output += `  -> LARGE GAP (${diff > 0 ? 'Model Too High' : 'Model Too Low'})\n`;
        }
    }
    fs.writeFileSync('simulation_results.txt', output);
    console.log("Simulation complete. Written to simulation_results.txt");
}

simulate();
