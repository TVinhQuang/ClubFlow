import { readFile } from 'node:fs/promises';
import { pool, transaction } from './db.mjs';
import { initialDemoMinute } from './config.mjs';

const schema = await readFile(new URL('./schema.sql', import.meta.url), 'utf8');
try {
  await transaction(async client => {
    await client.query("SELECT pg_advisory_xact_lock(hashtext(current_schema()), hashtext('clubflow-seed'))");
    await client.query(schema);
    await client.query('INSERT INTO demo_clock (minute) VALUES ($1) ON CONFLICT (singleton) DO NOTHING', [initialDemoMinute()]);
  });
  console.log('ClubFlow schema updated.');
} finally {
  await pool.end();
}
