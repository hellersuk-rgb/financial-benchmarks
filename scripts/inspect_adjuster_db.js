import { createClient } from '@libsql/client';

const url = 'libsql://adjuster-benchmarks-hellersuk-rgb.aws-eu-west-1.turso.io';
const authToken = 'eyJhbGciOiJFZERTQSIsInR5cCI6IkpXVCJ9.eyJhIjoicnciLCJpYXQiOjE3NjgyMzY1NjQsImlkIjoiOGMzZmJjMGMtYjI5Yi00ZGI4LThmMGEtNGVjMjk1MzA4YjE2IiwicmlkIjoiYzg0NzYyNGEtYzFiNy00ZWYyLTk1ZDYtN2U3NTYzY2E3ZTA4In0.LsjNVUFCrU6BKN-E9cAjffo6dEUvoK21zkeqAcCt8Or_UtIvAg2uDkAD_RGYvVYwaKnXBygSZ8A_UGkNAyBsBA';

async function inspect() {
    const client = createClient({ url, authToken });
    try {
        console.log("Connected to Adjuster DB. Checking for contamination...");

        const result = await client.execute("SELECT discipline, COUNT(*) as count FROM submissions GROUP BY discipline");

        console.log("\n___ DISCIPLINE BREAKDOWN ___");
        result.rows.forEach(row => {
            console.log(`${row.discipline}: ${row.count}`);
        });

    } catch (e) {
        console.error(e);
    }
}

inspect();
