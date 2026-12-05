import { readFile } from 'node:fs/promises';
import { pool, transaction } from './db.mjs';

const schema = await readFile(new URL('./schema.sql', import.meta.url), 'utf8');
try {
  await transaction(async client => {
    await client.query("SELECT pg_advisory_xact_lock(hashtext(current_schema()), hashtext('clubflow-seed'))");
    await client.query(schema);
  });
  console.log('ClubFlow schema updated.');
} finally {
  await pool.end();
}
