
async function testHandlerBenchmark() {
    console.log("--- Testing Claims Handler Benchmark logic ---");

    const payload = {
        jobTitle: 'Claims Handler',
        discipline: 'Domestic Property',
        region: 'South West',
        experience: '10–14 yrs',
        qualification: 'Not yet',
        baseSalary: 28000,
        bonus: 0
    };

    try {
        const response = await fetch('http://localhost:3001/api/submit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const data = await response.json();
        console.log(`Median: £${data.median}`);
        console.log(`Range: £${data.rangeLow} - £${data.rangeHigh}`);
        console.log(`Count: ${data.submissionCount}`);

    } catch (err) {
        console.error("Connection Error:", err);
    }
}

testHandlerBenchmark();
