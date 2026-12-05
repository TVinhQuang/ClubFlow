import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { base, json, login, restartServer } from './http-fixture.mjs';

const appRoot = fileURLToPath(new URL('../../', import.meta.url));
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
