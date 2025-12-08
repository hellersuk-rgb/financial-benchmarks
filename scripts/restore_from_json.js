import { initializeDb } from '../server/db.js';

const backupData = {
    "count": 51,
    "data": [
        { "id": 68, "jobTitle": "Loss Adjuster", "discipline": "Major Loss (Property)", "region": "Midlands", "experience": "3–5 yrs", "qualification": "ACILA", "baseSalary": 60000, "bonus": 20000, "totalPackage": 80000, "createdAt": "2025-12-05 14:42:26" },
        { "id": 67, "jobTitle": "Loss Adjuster", "discipline": "Domestic Property", "region": "North West", "experience": "3–5 yrs", "qualification": "Not yet", "baseSalary": 30000, "bonus": 0, "totalPackage": 30000, "createdAt": "2025-12-05 14:37:38" },
        { "id": 66, "jobTitle": "Loss Adjuster", "discipline": "Liability / Casualty", "region": "London", "experience": "15+ yrs", "qualification": "ACILA", "baseSalary": 110000, "bonus": 10000, "totalPackage": 120000, "createdAt": "2025-12-05 14:35:42" },
        { "id": 65, "jobTitle": "Loss Adjuster", "discipline": "Subsidence", "region": "Midlands", "experience": "6–9 yrs", "qualification": "Not yet", "baseSalary": 58000, "bonus": 0, "totalPackage": 58000, "createdAt": "2025-12-05 14:35:01" },
        { "id": 64, "jobTitle": "Loss Adjuster", "discipline": "Building Surveying", "region": "Midlands", "experience": "10–14 yrs", "qualification": "Not yet", "baseSalary": 40000, "bonus": 0, "totalPackage": 40000, "createdAt": "2025-12-05 14:34:02" },
        { "id": 63, "jobTitle": "Loss Adjuster", "discipline": "HNW / Private Clients", "region": "South East", "experience": "15+ yrs", "qualification": "Cert CILA", "baseSalary": 66000, "bonus": 0, "totalPackage": 66000, "createdAt": "2025-12-05 14:28:38" },
        { "id": 62, "jobTitle": "Claims Handler", "discipline": "Commercial Property", "region": "London", "experience": "6–9 yrs", "qualification": "Cert CILA", "baseSalary": 35000, "bonus": 1000, "totalPackage": 36000, "createdAt": "2025-12-05 14:28:21" },
        { "id": 61, "jobTitle": "Loss Adjuster", "discipline": "Commercial Property", "region": "Midlands", "experience": "15+ yrs", "qualification": "Cert CILA", "baseSalary": 60000, "bonus": 3500, "totalPackage": 63500, "createdAt": "2025-12-05 14:27:09" },
        { "id": 60, "jobTitle": "Loss Adjuster", "discipline": "Liability / Casualty", "region": "Scotland", "experience": "15+ yrs", "qualification": "Not yet", "baseSalary": 45000, "bonus": 2000, "totalPackage": 47000, "createdAt": "2025-12-05 14:24:28" },
        { "id": 59, "jobTitle": "Loss Adjuster", "discipline": "Liability / Casualty", "region": "South East", "experience": "15+ yrs", "qualification": "ACILA", "baseSalary": 95000, "bonus": 0, "totalPackage": 95000, "createdAt": "2025-12-05 14:19:55" },
        { "id": 58, "jobTitle": "Loss Adjuster", "discipline": "Liability / Casualty", "region": "South East", "experience": "3–5 yrs", "qualification": "Cert CILA", "baseSalary": 45000, "bonus": 2000, "totalPackage": 47000, "createdAt": "2025-12-05 14:19:38" },
        { "id": 57, "jobTitle": "Loss Adjuster", "discipline": "Commercial Property", "region": "Midlands", "experience": "6–9 yrs", "qualification": "Dip CILA", "baseSalary": 48000, "bonus": 5000, "totalPackage": 53000, "createdAt": "2025-12-05 14:14:12" },
        { "id": 56, "jobTitle": "Loss Adjuster", "discipline": "Liability / Casualty", "region": "Midlands", "experience": "10–14 yrs", "qualification": "Dip CILA", "baseSalary": 50000, "bonus": 2000, "totalPackage": 52000, "createdAt": "2025-12-05 14:09:59" },
        { "id": 55, "jobTitle": "Loss Adjuster", "discipline": "Major Loss (Property)", "region": "London", "experience": "10–14 yrs", "qualification": "ACILA", "baseSalary": 80000, "bonus": 10000, "totalPackage": 90000, "createdAt": "2025-12-05 14:09:36" },
        { "id": 54, "jobTitle": "Loss Adjuster", "discipline": "HNW / Private Clients", "region": "London", "experience": "15+ yrs", "qualification": "ACILA", "baseSalary": 68000, "bonus": 0, "totalPackage": 68000, "createdAt": "2025-12-05 14:09:06" },
        { "id": 53, "jobTitle": "Loss Adjuster", "discipline": "Commercial Property", "region": "North West", "experience": "3–5 yrs", "qualification": "Cert CILA", "baseSalary": 34600, "bonus": 9000, "totalPackage": 43600, "createdAt": "2025-12-05 14:08:35" },
        { "id": 52, "jobTitle": "Loss Adjuster", "discipline": "HNW / Private Clients", "region": "London", "experience": "3–5 yrs", "qualification": "Cert CILA", "baseSalary": 45000, "bonus": 5000, "totalPackage": 50000, "createdAt": "2025-12-05 14:05:37" },
        { "id": 51, "jobTitle": "Loss Adjuster", "discipline": "HNW / Private Clients", "region": "South West", "experience": "0–2 yrs", "qualification": "Cert CILA", "baseSalary": 45000, "bonus": 6000, "totalPackage": 51000, "createdAt": "2025-12-05 14:03:07" },
        { "id": 50, "jobTitle": "Loss Adjuster", "discipline": "Major Loss (Property)", "region": "Midlands", "experience": "3–5 yrs", "qualification": "ACILA", "baseSalary": 80000, "bonus": 0, "totalPackage": 80000, "createdAt": "2025-12-05 14:01:34" },
        { "id": 49, "jobTitle": "Loss Adjuster", "discipline": "Commercial Property", "region": "Midlands", "experience": "10–14 yrs", "qualification": "Dip CILA", "baseSalary": 48500, "bonus": 2500, "totalPackage": 51000, "createdAt": "2025-12-05 13:58:54" },
        { "id": 48, "jobTitle": "Loss Adjuster", "discipline": "HNW / Private Clients", "region": "South East", "experience": "3–5 yrs", "qualification": "Cert CILA", "baseSalary": 42300, "bonus": 10000, "totalPackage": 52300, "createdAt": "2025-12-05 13:56:42" },
        { "id": 47, "jobTitle": "Claims Handler", "discipline": "Liability / Casualty", "region": "North West", "experience": "3–5 yrs", "qualification": "Not yet", "baseSalary": 27500, "bonus": 0, "totalPackage": 27500, "createdAt": "2025-12-05 13:55:52" },
        { "id": 46, "jobTitle": "Loss Adjuster", "discipline": "Liability / Casualty", "region": "North West", "experience": "0–2 yrs", "qualification": "Not yet", "baseSalary": 31000, "bonus": 0, "totalPackage": 31000, "createdAt": "2025-12-05 13:55:02" },
        { "id": 45, "jobTitle": "Loss Adjuster", "discipline": "Major Loss (Property)", "region": "London", "experience": "10–14 yrs", "qualification": "Dip CILA", "baseSalary": 150000, "bonus": 20000, "totalPackage": 170000, "createdAt": "2025-12-05 13:54:22" },
        { "id": 44, "jobTitle": "Loss Adjuster", "discipline": "Domestic Property", "region": "North East", "experience": "15+ yrs", "qualification": "Cert CILA", "baseSalary": 52000, "bonus": 2000, "totalPackage": 54000, "createdAt": "2025-12-05 13:52:56" },
        { "id": 43, "jobTitle": "Loss Adjuster", "discipline": "Domestic Property", "region": "Midlands", "experience": "0–2 yrs", "qualification": "Not yet", "baseSalary": 31000, "bonus": 0, "totalPackage": 31000, "createdAt": "2025-12-05 13:52:52" },
        { "id": 42, "jobTitle": "Claims Handler", "discipline": "Domestic Property", "region": "Midlands", "experience": "0–2 yrs", "qualification": "Not yet", "baseSalary": 31000, "bonus": 0, "totalPackage": 31000, "createdAt": "2025-12-05 13:52:17" },
        { "id": 41, "jobTitle": "Loss Adjuster", "discipline": "Major Loss (Property)", "region": "South West", "experience": "6–9 yrs", "qualification": "ACILA", "baseSalary": 70000, "bonus": 19000, "totalPackage": 89000, "createdAt": "2025-12-05 13:52:11" },
        { "id": 40, "jobTitle": "Loss Adjuster", "discipline": "Forensic Accounting / Business Interruption", "region": "North West", "experience": "6–9 yrs", "qualification": "ACILA", "baseSalary": 70000, "bonus": 10000, "totalPackage": 80000, "createdAt": "2025-12-05 13:50:18" },
        { "id": 39, "jobTitle": "Loss Adjuster", "discipline": "Commercial Property", "region": "Midlands", "experience": "6–9 yrs", "qualification": "Dip CILA", "baseSalary": 50000, "bonus": 7000, "totalPackage": 57000, "createdAt": "2025-12-05 13:48:57" },
        { "id": 38, "jobTitle": "Loss Adjuster", "discipline": "Major Loss (Property)", "region": "South West", "experience": "6–9 yrs", "qualification": "ACILA", "baseSalary": 68000, "bonus": 10000, "totalPackage": 78000, "createdAt": "2025-12-05 13:48:30" },
        { "id": 37, "jobTitle": "Claims Handler", "discipline": "Financial Lines", "region": "Scotland", "experience": "3–5 yrs", "qualification": "Cert CILA", "baseSalary": 1, "bonus": 0, "totalPackage": 1, "createdAt": "2025-12-05 13:48:28" },
        { "id": 36, "jobTitle": "Loss Adjuster", "discipline": "Major Loss (Property)", "region": "North West", "experience": "10–14 yrs", "qualification": "ACILA", "baseSalary": 75000, "bonus": 20000, "totalPackage": 95000, "createdAt": "2025-12-05 13:47:45" },
        { "id": 35, "jobTitle": "Loss Adjuster", "discipline": "HNW / Private Clients", "region": "Remote UK", "experience": "3–5 yrs", "qualification": "Cert CILA", "baseSalary": 68000, "bonus": 13500, "totalPackage": 81500, "createdAt": "2025-12-05 13:47:41" },
        { "id": 34, "jobTitle": "Loss Adjuster", "discipline": "Energy", "region": "London", "experience": "6–9 yrs", "qualification": "Cert CILA", "baseSalary": 100000, "bonus": 45000, "totalPackage": 145000, "createdAt": "2025-12-05 13:47:30" },
        { "id": 33, "jobTitle": "Loss Adjuster", "discipline": "Commercial Property", "region": "Scotland", "experience": "3–5 yrs", "qualification": "Not yet", "baseSalary": 35000, "bonus": 12000, "totalPackage": 47000, "createdAt": "2025-12-05 13:46:33" },
        { "id": 32, "jobTitle": "Loss Adjuster", "discipline": "HNW / Private Clients", "region": "North East", "experience": "0–2 yrs", "qualification": "Not yet", "baseSalary": 34000, "bonus": 5000, "totalPackage": 39000, "createdAt": "2025-12-05 13:46:07" },
        { "id": 31, "jobTitle": "Loss Adjuster", "discipline": "Major Loss (Property)", "region": "North East", "experience": "15+ yrs", "qualification": "ACILA", "baseSalary": 67000, "bonus": 15000, "totalPackage": 82000, "createdAt": "2025-12-05 13:42:25" },
        { "id": 30, "jobTitle": "Loss Adjuster", "discipline": "Commercial Property", "region": "North West", "experience": "6–9 yrs", "qualification": "Not yet", "baseSalary": 55000, "bonus": 15000, "totalPackage": 70000, "createdAt": "2025-12-05 13:41:26" },
        { "id": 29, "jobTitle": "Loss Adjuster", "discipline": "Domestic Property", "region": "Midlands", "experience": "3–5 yrs", "qualification": "Cert CILA", "baseSalary": 43000, "bonus": 5000, "totalPackage": 48000, "createdAt": "2025-12-05 13:39:40" },
        { "id": 28, "jobTitle": "Loss Adjuster", "discipline": "Commercial Property", "region": "South East", "experience": "3–5 yrs", "qualification": "Not yet", "baseSalary": 48000, "bonus": 10000, "totalPackage": 58000, "createdAt": "2025-12-05 13:35:33" },
        { "id": 27, "jobTitle": "Loss Adjuster", "discipline": "Major Loss (Property)", "region": "Scotland", "experience": "10–14 yrs", "qualification": "FCILA", "baseSalary": 100000, "bonus": 0, "totalPackage": 100000, "createdAt": "2025-12-05 13:34:53" },
        { "id": 26, "jobTitle": "Loss Adjuster", "discipline": "Commercial Property", "region": "North West", "experience": "3–5 yrs", "qualification": "Dip CILA", "baseSalary": 33000, "bonus": 5000, "totalPackage": 38000, "createdAt": "2025-12-05 13:31:28" },
        { "id": 25, "jobTitle": "Loss Adjuster", "discipline": "Major Loss (Property)", "region": "North West", "experience": "6–9 yrs", "qualification": "Dip CILA", "baseSalary": 45000, "bonus": 5000, "totalPackage": 50000, "createdAt": "2025-12-05 13:30:32" },
        { "id": 24, "jobTitle": "Loss Adjuster", "discipline": "Commercial Property", "region": "Scotland", "experience": "6–9 yrs", "qualification": "Cert CILA", "baseSalary": 50000, "bonus": 0, "totalPackage": 50000, "createdAt": "2025-12-05 13:29:50" },
        { "id": 23, "jobTitle": "Loss Adjuster", "discipline": "Forensic Accounting / Business Interruption", "region": "London", "experience": "15+ yrs", "qualification": "Not yet", "baseSalary": 150000, "bonus": 0, "totalPackage": 150000, "createdAt": "2025-12-05 13:29:42" },
        { "id": 22, "jobTitle": "Loss Adjuster", "discipline": "Energy", "region": "London", "experience": "15+ yrs", "qualification": "Not yet", "baseSalary": 150000, "bonus": 200000, "totalPackage": 350000, "createdAt": "2025-12-05 13:28:22" },
        { "id": 21, "jobTitle": "Loss Adjuster", "discipline": "Engineering / Construction", "region": "Scotland", "experience": "6–9 yrs", "qualification": "Cert CILA", "baseSalary": 65000, "bonus": 16000, "totalPackage": 81000, "createdAt": "2025-12-05 13:26:38" },
        { "id": 20, "jobTitle": "Loss Adjuster", "discipline": "Domestic Property", "region": "North West", "experience": "3–5 yrs", "qualification": "Not yet", "baseSalary": 30000, "bonus": 1500, "totalPackage": 31500, "createdAt": "2025-12-05 13:26:00" },
        { "id": 19, "jobTitle": "Loss Adjuster", "discipline": "Major Loss (Property)", "region": "Midlands", "experience": "15+ yrs", "qualification": "ACILA", "baseSalary": 68000, "bonus": 5000, "totalPackage": 73000, "createdAt": "2025-12-05 13:20:54" },
        { "id": 18, "jobTitle": "Claims Handler", "discipline": "Domestic Property", "region": "North West", "experience": "0–2 yrs", "qualification": "Cert CILA", "baseSalary": 30000, "bonus": 500, "totalPackage": 30500, "createdAt": "2025-12-05 12:47:55" }
    ]
};

async function restoreData() {
    try {
        const db = await initializeDb();

        console.log(`Attempting to restore ${backupData.data.length} records...`);

        for (const row of backupData.data) {
            await db.execute({
                sql: `INSERT INTO submissions (
                  id, jobTitle, discipline, region, experience, qualification, 
                  baseSalary, bonus, totalPackage, createdAt
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                args: [
                    row.id,
                    row.jobTitle,
                    row.discipline,
                    row.region,
                    row.experience,
                    row.qualification,
                    row.baseSalary,
                    row.bonus,
                    row.totalPackage,
                    row.createdAt
                ]
            });
        }

        console.log('Success! Data restored.');
    } catch (error) {
        console.error('Error restoring data:', error);
    }
}

restoreData();
