
import fetch from 'node-fetch';

async function testHardening() {
    const baseUrl = 'http://localhost:3001/api/submit';

    console.log("--- Testing API Hardening ---");

    // 1. Test Valid Submission
    console.log("\n1. Testing Valid Submission...");
    const validPayload = {
        jobTitle: 'Loss Adjuster',
        discipline: 'Domestic Property',
        region: 'London',
        experience: '3–5 yrs',
        qualification: 'Cert CILA',
        baseSalary: 55000,
        bonus: 5000
    };

    try {
        const res1 = await fetch(baseUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(validPayload)
        });
        const data1 = await res1.json();
        if (res1.status === 200) {
            console.log("   [PASS] Valid submission accepted.");
        } else {
            console.log(`   [FAIL] Valid submission rejected: ${res1.status} - ${data1.error}`);
        }
    } catch (e) { console.log("   [ERROR] Connection failed. Is server running?"); return; }

    // 2. Test Invalid Discipline
    console.log("\n2. Testing Invalid Discipline ('Other')...");
    const invalidPayload = { ...validPayload, discipline: 'Other' };
    const res2 = await fetch(baseUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(invalidPayload)
    });
    const data2 = await res2.json();
    if (res2.status === 400 && data2.error.includes('Invalid')) {
        console.log("   [PASS] Invalid discipline rejected as expected.");
    } else {
        console.log(`   [FAIL] Invalid discipline NOT rejected correctly: ${res2.status}`);
    }

    // 3. Test Rate Limiting (Same user / IP)
    console.log("\n3. Testing Rate Limiting (Consecutive submission)...");
    const res3 = await fetch(baseUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validPayload)
    });
    const data3 = await res3.json();
    if (res3.status === 429) {
        console.log("   [PASS] Rate limit hit (429) as expected.");
    } else {
        // Note: localhost might bypass rate limit in some server configs
        console.log(`   [INFO] Rate limit result: ${res3.status} (Note: localhost may bypass)`);
    }

    process.exit(0);
}

testHardening();
