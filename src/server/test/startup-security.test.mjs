import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { randomBytes } from 'node:crypto';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';

const entry = fileURLToPath(new URL('../src/start.mjs', import.meta.url));

test('S2 the server answers HTTP with a configured key and refuses startup without JWT_SECRET', { timeout: 15000 }, async () => {
  const env = { ...process.env, PORT: '0', DATABASE_URL: 'postgresql://127.0.0.1:1/unused' };
  delete env.JWT_SECRET;
  for (const configured of [true, false]) {
    const child = spawn(process.execPath, [entry], {
      env: configured ? { ...env, JWT_SECRET: randomBytes(32).toString('hex') } : env,
      stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true
    });
    const closed = once(child, 'close');
    let diagnostic = '';
    child.stderr.on('data', chunk => { diagnostic += chunk; });
    const lines = createInterface({ input: child.stdout });
    try {
      const [event, value] = await Promise.race([
        once(lines, 'line', { signal: AbortSignal.timeout(5000) }).then(([line]) => ['output', line]),
        closed.then(([code]) => ['exit', code])
      ]);
      if (!configured) {
        assert.equal(event, 'exit', 'missing JWT_SECRET must prevent listening');
        assert.ok(Number.isInteger(value) && value !== 0);
        assert.match(diagnostic, /JWT_SECRET/);
        continue;
      }
      assert.equal(event, 'output', diagnostic);
      const match = /listening on (\d+)/.exec(value);
      assert.ok(match, value);
      const url = 'http://127.0.0.1:' + match[1] + '/api/auth/login';
      const response = await fetch(url, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}', signal: AbortSignal.timeout(3000)
      });
      assert.equal(response.status, 400);
      const { error } = await response.json();
      assert.equal(error.code, 'VALIDATION');
      assert.deepEqual(Object.keys(error.fields).sort(), ['email', 'password']);
    } finally {
      lines.close();
      if (child.exitCode === null && child.signalCode === null) child.kill();
      await closed;
    }
  }
});
