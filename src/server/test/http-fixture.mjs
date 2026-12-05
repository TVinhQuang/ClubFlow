import { after, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { randomBytes, randomUUID } from 'node:crypto';
import { mkdir, mkdtemp, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import pg from 'pg';
import { startTestServer } from './express-process.mjs';

const cwd = fileURLToPath(new URL('../', import.meta.url));
const schema = 'test_' + randomUUID().replaceAll('-', '');
export const key = randomBytes(32).toString('hex');
export let db, base;
let admin, env, server, uploads;

before(async () => {
  assert.ok(process.env.DATABASE_URL, 'Set DATABASE_URL to a disposable PostgreSQL test database');
  const url = new URL(process.env.DATABASE_URL);
  admin = new pg.Client({ connectionString: url.href });
  await admin.connect();
  await admin.query('CREATE SCHEMA ' + schema);
  url.searchParams.set('options', '-c search_path=' + schema);
  db = new pg.Client({ connectionString: url.href });
  await db.connect();
  const scratch = fileURLToPath(new URL('../../.tmp/', import.meta.url));
  await mkdir(scratch, { recursive: true });
  uploads = await mkdtemp(join(scratch, 'seed-test-'));
  env = { ...process.env, DATABASE_URL: url.href, JWT_SECRET: key, APP_TODAY: '2026-11-30T12:00', UPLOAD_DIR: uploads, PORT: '0' };
});

export async function restartServer({ reseed = false, signingKey = key, port = 0 } = {}) {
  await server?.stop();
  if (reseed) await seed();
  server = await startTestServer({ ...env, JWT_SECRET: signingKey }, port);
  base = server.base;
}

after(async () => {
  await server?.stop();
  await db?.end();
  if (admin) {
    try { await admin.query('DROP SCHEMA IF EXISTS ' + schema + ' CASCADE'); } finally { await admin.end(); }
  }
  if (uploads) await rm(uploads, { recursive: true });
});

export function seed(startingMinute = env.APP_TODAY) {
  return promisify(execFile)(process.execPath, ['src/seed.mjs'], { cwd, env: { ...env, APP_TODAY: startingMinute } });
}
export function migrate() {
  return promisify(execFile)(process.execPath, ['src/migrate.mjs'], { cwd, env });
}
beforeEach(() => restartServer({ reseed: true }));
export async function login(name) {
  const response = await fetch(base + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: name + '@clubflow.test', password: name + '-demo' }) });
  assert.equal(response.status, 200, 'demo sign-in for ' + name);
  return response.json();
}
export function get(path, token) {
  return fetch(base + '/api' + path, { headers: token ? { Authorization: 'Bearer ' + token } : {} });
}
export async function json(path, token) {
  const response = await get(path, token);
  assert.equal(response.status, 200, path);
  return response.json();
}
