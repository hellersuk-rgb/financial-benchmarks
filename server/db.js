import { createClient } from '@libsql/client';
import dotenv from 'dotenv';

dotenv.config();

let db;

export async function initializeDb() {
  if (db) return db;

  const url = process.env.TURSO_DATABASE_URL || 'file:./database_v2.sqlite';
  const authToken = process.env.TURSO_AUTH_TOKEN;

  db = createClient({
    url,
    authToken,
  });

  await db.execute(`
    CREATE TABLE IF NOT EXISTS submissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      jobTitle TEXT,
      discipline TEXT,
      region TEXT,
      experience TEXT,
      qualification TEXT,
      baseSalary INTEGER,
      bonus INTEGER,
      totalPackage INTEGER,
      ipHash TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  return db;
}

export async function getDb() {
  if (!db) await initializeDb();
  return db;
}
