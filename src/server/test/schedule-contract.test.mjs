// Replay of the scheduling contracts the way the PA4 marker does (rubric, marking step 5): each file
// alone, against a freshly seeded Express server (http-fixture reseeds before each test).
// Owner: Nguyễn Thái Cường. Pattern of "Foundation replays …" in foundation-contract.test.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { base } from './http-fixture.mjs';

const appRoot = fileURLToPath(new URL('../../', import.meta.url));
const SUMMARY = /\b(\d+)\/(\d+) examples answered as written; (\d+) FAIL line\(s\)/;

/** Run contract-check on one file; keep its output even when it exits 1, so the assertion shows the FAIL count. */
async function replay(file) {
  try {
    const { stdout } = await promisify(execFile)(process.execPath, [
      'checks/contract-check.mjs', '--base', base, '--only', file, '--strict-values'
    ], { cwd: appRoot });
    return stdout;
  } catch (error) {
    if (typeof error.stdout !== 'string') throw error;
    return error.stdout;
  }
}

for (const [rules, file] of [['R5 R6 R7', '06-schedule.md'], ['R8 S4', '07-interviews.md']]) {
  test(rules + ' replay ' + file + ' against a freshly seeded Express server', async () => {
    const stdout = await replay(file);
    const summary = SUMMARY.exec(stdout)?.[0] ?? 'no summary line';
    const failures = stdout.split(/\r?\n/).filter(line => line.startsWith('FAIL')).join('\n');
    assert.match(stdout, /\b([1-9]\d*)\/\1 examples answered as written; 0 FAIL line\(s\)/,
      file + ': ' + summary + (failures ? '\n' + failures : ''));
  });
}
