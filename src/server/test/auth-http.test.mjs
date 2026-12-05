import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { test } from 'node:test';
import jwt from 'jsonwebtoken';
import { base, json, key, login } from './http-fixture.mjs';

test('C2 protected Express routes require a signed, current session and return the contract error', async () => {
  const { token, user } = await login('exec');
  const applicant = await login('studenta');
  const now = Math.floor(Date.now() / 1000);
  const day = 24 * 60 * 60;
  // Issue same-role credentials with the private fixture key. No production key or stored token is used.
  const sign = (times, signingKey = key, options = {}) => jwt.sign(
    { sub: user.id, role: user.role, ...times }, signingKey, { algorithm: 'HS256', ...options }
  );
  const [header, payload, signature] = token.split('.');
  // Trailing JSON whitespace keeps the same user and claims but changes the signed bytes.
  const originalJson = Buffer.from(payload, 'base64url').toString('utf8');
  const withWhitespace = Buffer.from(originalJson + '\n').toString('base64url');
  assert.deepEqual(JSON.parse(Buffer.from(withWhitespace, 'base64url')), JSON.parse(originalJson));
  const current = { iat: now, exp: now + day };
  const invalid = [
    ['missing token', null],
    ['expired session', sign({ iat: now - 60, exp: now - 1 })],
    ['different test key', sign(current, randomBytes(32))],
    ['signature lost', header + '.' + payload + '.'],
    // Fixed anonymous format sample: an unsecured header and an empty claims object.
    ['anonymous unsecured JWT', 'eyJhbGciOiJub25lIn0.e30.'],
    ['changed payload bytes, identical JSON claims', [header, withWhitespace, signature].join('.')],
    ['missing expiry', sign({ iat: now })],
    ['missing issue time', sign({ exp: now + 60 }, key, { noTimestamp: true })],
    ['over 24 hours', sign({ iat: now, exp: now + day + 1 })]
  ];
  const draft = '/campaigns/current/draft';
  const setup = '/campaigns/current/interview-setup';
  const protectedRoutes = [
    ['GET', draft], ['PUT', draft], ['POST', '/campaigns/current/publish'],
    ['GET', setup], ['PUT', setup], ['PATCH', '/demo/clock'],
    ['GET', '/applications'], ['POST', '/applications'], ['GET', '/applications/mine'],
    ['GET', '/applications/A01'], ['GET', '/applications/A01/cv'], ['PATCH', '/applications/A01/screening'],
    ['GET', '/interviews'], ['GET', '/interviews/A01']
  ];
  const expected = await json(draft, token);
  assert.equal(expected.campaign.id, 'campaign-media-2026');
  assert.deepEqual(await json(draft, sign(current)), expected);
  for (const [label, credential] of invalid) {
    for (const [method, path] of protectedRoutes) {
      const context = [label, method, path].join(' ');
      const response = await fetch(base + '/api' + path, {
        method, headers: credential ? { Authorization: 'Bearer ' + credential } : {}
      });
      assert.equal(response.status, 401, context);
      assert.deepEqual(await response.json(), {
        error: { code: 'UNAUTHORIZED', message: 'Vui lòng đăng nhập.', fields: {} }
      }, context);
    }
  }
  const forbidden = await fetch(base + '/api' + draft, { headers: { Authorization: 'Bearer ' + applicant.token } });
  assert.equal(forbidden.status, 403);
  assert.deepEqual(await forbidden.json(), {
    error: { code: 'FORBIDDEN', message: 'Không có quyền truy cập.', fields: {} }
  });
  assert.deepEqual(await json(draft, token), expected);
});
