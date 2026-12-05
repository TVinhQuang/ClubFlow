import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { test } from 'node:test';
import jwt from 'jsonwebtoken';

test('C2 the role middleware requires a positive session lifetime of at most 24 hours', async t => {
  process.env.JWT_SECRET = randomBytes(32).toString('hex');
  process.env.DATABASE_URL = 'postgresql://127.0.0.1:1/unused';
  const { allow } = await import('../src/auth.mjs');
  const issued = Math.floor(Date.now() / 1000);
  const day = 24 * 60 * 60;
  // Isolate the lifetime check after signature verification. No signed tokens or database are needed here.
  let claims;
  t.mock.method(jwt, 'verify', () => claims);
  const middleware = allow('applicant');
  for (const [label, times, expected] of [
    ['issued session', { iat: issued, exp: issued + day / 2 }, 200],
    ['24-hour boundary', { iat: issued, exp: issued + day }, 200],
    ['over 24 hours', { iat: issued, exp: issued + day + 1 }, 401],
    ['missing expiry', { iat: issued }, 401],
    ['missing issue time', { exp: issued + day }, 401],
    ['reversed times', { iat: issued, exp: issued - 1 }, 401]
  ]) {
    claims = { sub: 'u-studenta', role: 'applicant', ...times };
    const request = { get: () => 'Bearer unit-test' };
    const error = await new Promise(resolve => middleware(request, {}, resolve));
    assert.equal(error?.status ?? 200, expected, label);
    if (expected === 401) assert.equal(error.code, 'UNAUTHORIZED', label);
  }
});
