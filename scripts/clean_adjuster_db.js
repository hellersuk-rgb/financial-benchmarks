import { createClient } from '@libsql/client';

const url = 'libsql://adjuster-benchmarks-hellersuk-rgb.aws-eu-west-1.turso.io';
const authToken = 'eyJhbGciOiJFZERTQSIsInR5cCI6IkpXVCJ9.eyJhIjoicnciLCJpYXQiOjE3NjgyMzY1NjQsImlkIjoiOGMzZmJjMGMtYjI5Yi00ZGI4LThmMGEtNGVjMjk1MzA4YjE2IiwicmlkIjoiYzg0NzYyNGEtYzFiNy00ZWYyLTk1ZDYtN2U3NTYzY2E3ZTA4In0.LsjNVUFCrU6BKN-E9cAjffo6dEUvoK21zkeqAcCt8Or_UtIvAg2uDkAD_RGYvVYwaKnXBygSZ8A_UGkNAyBsBA';

const CONTAMINATED_DISCIPLINES = [
    'Administrator',
    'Chartered Financial Advisor',
    'Chartered Financial Planner',
    'Chartered Paraplanner',
    'Financial Planner',
    'Paraplanner'
];

async function clean() {
    const client = createClient({ url, authToken });
    try {
        console.log("Connected to Adjuster DB. Cleaning contaminated records...");

        const placeholders = CONTAMINATED_DISCIPLINES.map(() => '?').join(',');
        const query = `DELETE FROM submissions WHERE discipline IN (${placeholders})`;

        console.log(`Executing: ${query}`);
        console.log(`Targets: ${CONTAMINATED_DISCIPLINES.join(', ')}`);

        const result = await client.execute({
            sql: query,
            args: CONTAMINATED_DISCIPLINES
        });

        console.log(`\n___ CLEANUP COMPLETE ___`);
        console.log(`Rows affected: ${result.rowsAffected}`);

    } catch (e) {
        console.error(e);
    }
}

clean();
