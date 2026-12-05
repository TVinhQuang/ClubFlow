import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { base, db, json, login, migrate, restartServer } from './http-fixture.mjs';

const appRoot = fileURLToPath(new URL('../../', import.meta.url));

test('Migration preserves the private draft, public campaign, applications and advanced demo clock on repeated runs', async () => {
  const { token } = await login('exec');
  const draftPath = '/campaigns/current/draft';
  const published = await json('/campaigns/current');
  const applications = await json('/applications?sort=oldest', token);
  assert.equal(applications.total, 9);
  const { campaign } = await json(draftPath, token);
  const changed = { ...campaign, name: 'Migration rehearsal' };
  const headers = { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' };
  const save = await fetch(base + '/api' + draftPath, { method: 'PUT', headers, body: JSON.stringify(changed) });
  assert.equal(save.status, 200);
  const minute = '2026-12-01T09:40';
  const clock = await fetch(base + '/api/demo/clock', {
    method: 'PATCH', headers, body: JSON.stringify({ now: minute })
  });
  assert.equal(clock.status, 200);
  for (let run = 0; run < 2; run++) {
    await migrate();
    assert.deepEqual((await json(draftPath, token)).campaign, changed);
    assert.deepEqual(await json('/campaigns/current'), published);
    assert.deepEqual(await json('/applications?sort=oldest', token), applications);
    assert.deepEqual((await db.query('SELECT minute FROM demo_clock WHERE singleton')).rows, [{ minute }]);
  }
});

for (const file of ['00-demo-clock.md', '01-auth.md', '02-campaigns.md', '03-interview-setup.md']) {
  test('Foundation replays ' + file + ' against a freshly seeded Express server', async () => {
    const { stdout } = await promisify(execFile)(process.execPath, [
      'checks/contract-check.mjs', '--base', base, '--only', file, '--strict-values'
    ], { cwd: appRoot });
    assert.match(stdout, /\b([1-9]\d*)\/\1 examples answered as written; 0 FAIL line\(s\)/);
  });
}

test('C4 saved interview settings persist across a server restart without reseeding', async () => {
  const path = '/campaigns/current/interview-setup';
  const { token } = await login('exec');
  const original = await json(path, token);
  assert.equal(original.settings.duration, 20);
  const settings = { ...original.settings, duration: 30 };
  const saved = await fetch(base + '/api' + path, {
    method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
    body: JSON.stringify(settings)
  });
  assert.equal(saved.status, 200);
  await restartServer();
  assert.deepEqual(await json(path, token), { ...original, settings });
});
