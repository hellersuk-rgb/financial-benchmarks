
async function testValidation() {
    const testCases = [
        { desc: "Too Low (£1)", salary: 1 },
        { desc: "Too High (£1M)", salary: 1000000 },
        { desc: "Valid (£50k)", salary: 50000 }
    ];

    console.log("--- Testing Salary Safety Rails ---");

    for (const test of testCases) {
        const payload = {
            jobTitle: 'Loss Adjuster',
            discipline: 'Domestic Property',
            region: 'London',
            experience: '3–5 yrs',
            qualification: 'Cert CILA',
            baseSalary: test.salary,
            bonus: 0
        };

        try {
            const response = await fetch('http://localhost:3001/api/submit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (response.status === 400) {
                const data = await response.json();
                console.log(`[PASS] ${test.desc} -> Rejected: "${data.error}"`);
            } else if (response.status === 200) {
                console.log(`[?] ${test.desc} -> Accepted (Status 200)`);
                if (test.desc.includes("Valid")) console.log("       (Expected)");
                else console.log("       (FAIL - Should have rejected)");
            } else {
                console.log(`[FAIL] ${test.desc} -> Unexpected Status: ${response.status}`);
            }

        } catch (err) {
            console.error("Connection Error:", err);
        }
    }
}

testValidation();
