
async function verifyChartApi() {
    console.log("--- Verifying Chart API Response ---");

    // We submit a dummy profile to trigger the benchmark & calculation
    const payload = {
        jobTitle: 'Loss Adjuster',
        discipline: 'Commercial Property',
        region: 'London',
        experience: '3–5 yrs',
        qualification: 'Dip CILA',
        baseSalary: 45000,
        bonus: 5000
    };

    try {
        const response = await fetch('http://localhost:3001/api/submit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        console.log(`Discipline: ${payload.discipline}`);

        if (data.experienceTrend) {
            console.log("\n[Chart Data Received]");
            console.log("Experience Trend:", JSON.stringify(data.experienceTrend));
            console.log("Qualification Trend:", JSON.stringify(data.qualificationTrend));

            // Basic validation
            const hasExpData = data.experienceTrend.some(v => v !== null);
            const hasQualData = data.qualificationTrend && data.qualificationTrend.some(v => v !== null);

            console.log("Exp Data Valid:", hasExpData);
            console.log("Qual Data Valid:", hasQualData);

            if (hasExpData && hasQualData) {
                console.log("SUCCESS: Both charts are being populated from the niche.");
            } else if (hasExpData) {
                console.log("WARNING: Exp data found but Qual data is empty.");
            } else {
                console.log("WARNING: Chart data is missing or empty.");
            }
        } else {
            console.log("ERROR: No chart data in response.");
            console.log("Keys received:", Object.keys(data));
        }

    } catch (err) {
        console.error("API Call Failed:", err);
    }
}

verifyChartApi();
