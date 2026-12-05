import { test } from 'node:test';
import assert from 'node:assert/strict';
import { base, get, json, login } from './http-fixture.mjs';

test('S1 sign-in and application filters treat punctuation as data and reject unsupported sort fields', async () => {
  const { token } = await login('exec');
  const credentials = { email: "o'neill@clubflow.test", password: 'demo-only' };
  for (const body of [credentials, { email: 'exec@clubflow.test', password: "doesn't-match" }]) {
    const response = await fetch(base + '/api/auth/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
    });
    assert.equal(response.status, 401);
    const result = await response.json();
    assert.equal(result.error.code, 'UNAUTHORIZED');
    assert.equal(Object.hasOwn(result, 'token'), false);
  }
  async function list(query) {
    return json('/applications?' + new URLSearchParams(query), token);
  }
  const normal = { search: 'A01', positionId: 'position-content', sort: 'oldest' };
  assert.deepEqual((await list(normal)).applications.map(a => a.id), ['A01']);
  for (const query of [{ search: "O'Neill" }, { positionId: "content's" }]) {
    const result = await list(query);
    assert.deepEqual(result.applications, []);
    assert.equal(result.total, 0);
  }
  for (const [field, value] of [['sort', 'archived'], ['status', 'unknown'], ['page', 'one'], ['limit', '51']]) {
    const response = await get('/applications?' + new URLSearchParams({ [field]: value }), token);
    assert.equal(response.status, 400, field);
    const { error } = await response.json();
    assert.equal(error.code, 'VALIDATION');
    assert.ok(error.fields[field], field);
  }
  assert.deepEqual((await list(normal)).applications.map(a => a.id), ['A01']);
});

test('S3 public and authenticated responses expose no cross-origin access to an unapproved site', async () => {
  const { token } = await login('exec');
  const origin = 'http://attacker.example';
  for (const [path, headers, field] of [
    ['/campaigns/current', {}, 'campaign'],
    ['/campaigns/current/draft', { Authorization: 'Bearer ' + token }, 'campaign']
  ]) {
    for (const requestHeaders of [headers, { ...headers, Origin: origin }]) {
      const response = await fetch(base + '/api' + path, { headers: requestHeaders });
      assert.equal(response.status, 200, path);
      assert.equal((await response.json())[field].id, 'campaign-media-2026');
      if (requestHeaders.Origin) {
        assert.ok(!['*', origin].includes(response.headers.get('access-control-allow-origin')));
      }
    }
  }
  const preflight = await fetch(base + '/api/campaigns/current/draft', { method: 'OPTIONS', headers: {
    Origin: origin, 'Access-Control-Request-Method': 'PUT', 'Access-Control-Request-Headers': 'authorization, content-type'
  } });
  assert.ok(!['*', origin].includes(preflight.headers.get('access-control-allow-origin')));
});
