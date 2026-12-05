import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { test } from 'node:test';
import { startTestServer } from './express-process.mjs';

test('Demo clock requires a valid session before changing the time', async t => {
  const server = await startTestServer({
    ...process.env,
    JWT_SECRET: randomBytes(32).toString('hex'),
    DATABASE_URL: process.env.DATABASE_URL || 'postgresql://127.0.0.1:1/unused'
  });
  t.after(server.stop);
  for (const [name, authorization] of [['missing token', undefined], ['invalid token', 'Bearer invalid']]) {
    await t.test(name, async () => {
      const headers = { 'Content-Type': 'application/json' };
      if (authorization) headers.Authorization = authorization;
      const response = await fetch(server.base + '/api/demo/clock', {
        method: 'PATCH', headers, body: JSON.stringify({ now: '2026-11-30T22:01' })
      });
      const { error } = await response.json();
      assert.equal(response.status, 401, 'PATCH /api/demo/clock returned ' + response.status + ' ' + error?.code);
      assert.equal(error.code, 'UNAUTHORIZED');
      assert.deepEqual(error.fields, {});
    });
  }
});
