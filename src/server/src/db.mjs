import pg from 'pg';
import { databaseUrl } from './config.mjs';
if (!databaseUrl) throw new Error('DATABASE_URL is required.');
export const pool = new pg.Pool({ connectionString: databaseUrl });
export async function transaction(fn) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const value = await fn(client);
    await client.query('COMMIT');
    return value;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
