
async function testSecurity() {
    console.log("--- Testing Bonus Sanity Check ---");

    const payload = {
        jobTitle: 'Loss Adjuster',
        discipline: 'Domestic Property',
        region: 'London',
        experience: '3–5 yrs',
        qualification: 'Cert CILA',
        baseSalary: 40000,
        bonus: 45000 // HIGHER THAN BASE -> Should Fail
    };

    try {
        const response = await fetch('http://localhost:3001/api/submit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (response.status === 400) {
            const data = await response.json();
            console.log(`[PASS] Bonus > Base Rejected: "${data.error}"`);
        } else {
            console.log(`[FAIL] Unexpected Status: ${response.status}`);
        }

    } catch (err) {
        console.error("Connection Error:", err);
    }
}

testSecurity();
