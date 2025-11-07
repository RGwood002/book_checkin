import { Pool } from 'pg';

let pool: Pool | null = null;

export function getPool(): Pool {
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    });
  }
  return pool;
}

export async function query(text: string, params?: any[]) {
  const pool = getPool();
  const start = Date.now();
  try {
    const res = await pool.query(text, params);
    const duration = Date.now() - start;
    console.log('Executed query', { text, duration, rows: res.rowCount });
    return res;
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
}

export interface Book {
  id: number;
  title: string;
  author: string | null;
  isbn: string | null;
  description: string | null;
  qr_code_id: string;
  created_at: Date;
  updated_at: Date;
}

export interface CheckIn {
  id: number;
  book_id: number;
  username: string;
  checked_in_at: Date;
  notes: string | null;
}
