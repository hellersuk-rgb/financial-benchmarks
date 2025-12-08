
async function testSubmit() {
    const response = await fetch('http://localhost:3001/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            jobTitle: 'Loss Adjuster',
            discipline: 'Domestic Property',
            region: 'Test Region',
            experience: '0–2 yrs',
            qualification: 'Not yet',
            baseSalary: 30000,
            bonus: 0
        })
    });

    const result = await response.json();
    console.log('Submit Result:', JSON.stringify(result, null, 2));
}

testSubmit();
