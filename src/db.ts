import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

export const db = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

export async function testDB() {
  const result = await db.query('SELECT NOW()');
  console.log('✅ DB Connected:', result.rows[0].now);
}
