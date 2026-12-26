import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { base, get, login } from './http-fixture.mjs';

const root = new URL('../../', import.meta.url);
const run = promisify(execFile);

// Each test starts with a fresh schema seed. Reuse the actual prerequisite
// examples on that server so no test depends on an earlier test's writes.
async function replay(file, expected) {
  const args = ['checks/contract-check.mjs', '--base', base, '--only', file];
  if (file !== '04-applications.md') args.push('--strict-values');
  const { stdout } = await run(process.execPath, args, { cwd: fileURLToPath(root) })
    .catch(error => { throw new Error(error.stdout || error.message, { cause: error }); });
  const count = /\b(\d+)\/\1 examples answered as written; 0 FAIL line\(s\)/.exec(stdout);
  assert.ok(count && Number(count[1]) >= expected, stdout);
  return stdout;
}

test('R2 R3 R4 S4 S5 replay 04-applications.md and verify both download bodies', async () => {
  const csv = '/applications/export?search=A01&sort=oldest';
  const cv = '/applications/A01/cv';
  const files = new Set([csv, cv]);
  const stdout = await replay('04-applications.md', 18);
  // The course parser only accepts JSON in an answer block. Require exact
  // values everywhere else, then compare these two files as bytes below.
  let endpoint;
  for (const line of stdout.split(/\r?\n/)) {
    if (line.startsWith('PASS')) endpoint = /\sGET \/api(\S+) → 200/.exec(line)?.[1];
    const note = /^\s+note\s*:\s*(.*)/.exec(line)?.[1];
    if (!note || note.includes('stand-in')) continue;
    assert.ok(note.startsWith('the example shows no body, the answer has ') && files.delete(endpoint), line);
  }
  assert.equal(files.size, 0, 'Expected both successful downloads in 04');

  const { token } = await login('exec');
  const markdown = await readFile(new URL('docs/api/04-applications.md', root), 'utf8');
  const rows = /```csv\r?\n([\s\S]+?)\r?\n```/.exec(markdown)?.[1];
  assert.ok(rows, 'Missing example CSV body');
  const list = await get(csv, token);
  assert.equal(list.status, 200);
  assert.equal(list.headers.get('content-type'), 'text/csv; charset=utf-8');
  assert.equal(list.headers.get('content-disposition'), 'attachment; filename="clubflow-applications.csv"');
  assert.deepEqual(Buffer.from(await list.arrayBuffer()), Buffer.from('\uFEFF' + rows.replace(/\r?\n/g, '\r\n')));

  const pdf = await get(cv, token);
  assert.equal(pdf.status, 200);
  assert.equal(pdf.headers.get('content-type'), 'application/pdf');
  assert.equal(pdf.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(pdf.headers.get('content-disposition'), `inline; filename="A01.pdf"; filename*=UTF-8''StudentA_Content_CV.pdf`);
  assert.deepEqual(Buffer.from(await pdf.arrayBuffer()), await readFile(new URL('mock/data/sample-cv.pdf', root)));
});

test('R8 S4 replay 08-outcomes.md from a fresh seed', async () => {
  await replay('07-interviews.md', 20);
  await replay('08-outcomes.md', 5);
});

test('R8 S4 replay 09-notifications.md from a fresh seed', async () => {
  await replay('07-interviews.md', 20);
  await replay('08-outcomes.md', 5);
  await replay('09-notifications.md', 2);
});
