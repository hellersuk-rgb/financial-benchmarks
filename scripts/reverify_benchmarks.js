
import { initializeDb } from '../server/db.js';
import fetch from 'node-fetch';

async function reverify() {
    const baseUrl = 'http://localhost:3001/api/submit';

    console.log("--- RE-VERIFYING USER SCENARIO ---");
    console.log("Scenario: Liability Adjuster, North West, 10–14 yrs, Dip CILA, £60k + £5k");

    const payload = {
        jobTitle: 'Loss Adjuster',
        discipline: 'Liability / Casualty',
        region: 'North West',
        experience: '10–14 yrs',
        qualification: 'Dip CILA',
        baseSalary: 60000,
        bonus: 5000
    };

    try {
        const res = await fetch(baseUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const data = await res.json();

        if (res.status === 200 && data.typicalBase) {
            console.log(`\nNew Result:`);
            console.log(`  Typical Base: £${Math.round(data.typicalBase).toLocaleString()}`);
            console.log(`  Range: £${Math.round(data.rangeLow).toLocaleString()} - £${Math.round(data.rangeHigh).toLocaleString()}`);

            // Previous Result (reported by user): £71,444 - £96,660 (Typical ~ £84,000)
            const oldTypical = 84000;
            const reduction = ((oldTypical - data.typicalBase) / oldTypical * 100).toFixed(1);
            console.log(`\nReduction: ${reduction}% compared to previous over-inflated result.`);

            if (data.typicalBase < 75000 && data.typicalBase > 60000) {
                console.log("\n[PASS] Benchmark is now in the expected realistic range (£60k-£75k).");
            } else {
                console.log("\n[WARN] Benchmark is still suspicious. Check logic.");
            }
        } else {
            console.log(`\n[FAIL] API Error: ${res.status} - ${JSON.stringify(data)}`);
        }
    } catch (e) {
        console.log(`\n[ERROR] Connection failed: ${e.message}. Is the server running?`);
    }

    process.exit(0);
}

reverify();
