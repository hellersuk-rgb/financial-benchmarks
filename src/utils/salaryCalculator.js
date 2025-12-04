export function calculateTotalPackage(base, bonusInput) {
    // Bonus is now always treated as a value (£)
    return base + bonusInput;
}

export function generateBenchmarks(profile) {
    // Seeded logic to generate realistic-looking data based on inputs
    const baseLine = 30000;

    // Experience multiplier
    const expMultipliers = {
        '0–2 yrs': 1.0,
        '3–5 yrs': 1.2,
        '6–9 yrs': 1.4,
        '10–14 yrs': 1.7,
        '15+ yrs': 2.0,
    };
    const expMult = expMultipliers[profile.experience] || 1.0;

    // Region multiplier
    const regionMultipliers = {
        'London': 1.25,
        'South East': 1.15,
        'South West': 1.05,
        'Midlands': 1.0,
        'North West': 1.0,
        'North East': 0.95,
        'Scotland': 1.0,
        'Wales': 0.95,
        'Northern Ireland': 0.95,
        'Remote UK': 1.05,
    };
    const regMult = regionMultipliers[profile.region] || 1.0;

    // Qualification multiplier (for benchmark purposes)
    const qualMultipliers = {
        'Not yet': 1.0,
        'Cert CILA': 1.05,
        'Dip CILA': 1.1,
        'Adv Dip CILA': 1.2,
        'ACILA': 1.3,
        'FCILA': 1.5,
    };

    // Calculate "Typical" Median for this profile
    const typicalBase = Math.round(baseLine * expMult * regMult * 1000) / 1000;

    // Generate range (25th - 75th percentile)
    const rangeLow = Math.round(typicalBase * 0.85);
    const rangeHigh = Math.round(typicalBase * 1.15);

    // Generate chart data: Experience vs Salary
    // We'll generate a line for the specific region
    const experienceTrend = Object.keys(expMultipliers).map(exp => {
        return Math.round(baseLine * expMultipliers[exp] * regMult);
    });

    // Generate chart data: Region comparison
    // We'll compare the user's experience level across regions
    const regionComparison = Object.keys(regionMultipliers).map(reg => {
        return Math.round(baseLine * expMult * regionMultipliers[reg]);
    });

    // Generate chart data: Total Package Distribution
    // Create a normal-ish distribution around the user's total package or the typical package
    // We'll just mock some bins
    const userTotal = calculateTotalPackage(profile.baseSalary, profile.bonus);
    const typicalTotal = calculateTotalPackage(typicalBase, 10); // Assume 10% bonus for typical

    const distributionData = [
        { range: '<30k', count: 5 },
        { range: '30k-45k', count: 15 },
        { range: '45k-60k', count: 25 },
        { range: '60k-80k', count: 35 },
        { range: '80k-100k', count: 20 },
        { range: '100k+', count: 10 },
    ];

    return {
        median: typicalBase,
        rangeLow,
        rangeHigh,
        experienceTrend,
        regionComparison,
        distributionData,
        userTotal,
    };
}
