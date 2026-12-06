// C5–C7 (owner: Lê Tấn Thành): submission, review, CV access and CSV export over real HTTP.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { base, db, get, json } from './http-fixture.mjs';

// The fixture's login(name) derives the password from the name, which fits exec and the interviewers only.
const PASSWORDS = {
  exec: 'exec-demo',
  studentA: 'studenta-demo',
  studentB: 'studentb-demo',
  'int-content': 'int-content-demo',
  'int-comms': 'int-comms-demo'
};
async function login(name) {
  const response = await fetch(base + '/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: name.toLowerCase() + '@clubflow.test', password: PASSWORDS[name] })
  });
  assert.equal(response.status, 200, 'demo sign-in for ' + name);
  return response.json();
}

const MB5 = 5 * 1024 * 1024;
const NOTE_A01 = 'A01 screening: verify the writing sample at interview.';

function pdf(size = 2048) {
  const bytes = Buffer.alloc(size, 0x20);
  bytes.write('%PDF-1.4\n% ClubFlow test CV\n', 0, 'latin1');
  return bytes;
}
function form(overrides = {}, file = { bytes: pdf(), name: 'cv.pdf', type: 'application/pdf' }) {
  const fields = {
    positionId: 'position-comms',
    studentName: 'Student B',
    studentId: '24127002',
    email: 'studentb@clubflow.test',
    year: 'Năm 2',
    major: 'Công nghệ thông tin',
    motivation: 'Mình muốn làm truyền thông cho CLB.',
    slotIds: '["slot-am1"]',
    ...overrides
  };
  const body = new FormData();
  for (const [key, value] of Object.entries(fields)) if (value !== undefined) body.append(key, value);
  if (file) body.append('cv', new Blob([file.bytes], { type: file.type }), file.name);
  return body;
}
async function apply(token, body) {
  const response = await fetch(base + '/api/applications', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token },
    body
  });
  return { status: response.status, body: await response.json() };
}
async function send(method, path, token, body) {
  const headers = token ? { Authorization: 'Bearer ' + token } : {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const response = await fetch(base + '/api' + path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const text = await response.text();
  return {
    status: response.status,
    headers: response.headers,
    text,
    body: text.startsWith('{') ? JSON.parse(text) : null
  };
}
async function stored() {
  const {
    rows: [row]
  } = await db.query('SELECT count(*)::int AS rows, count(cv_key)::int AS files FROM applications');
  return row;
}

test('R2 a statement over 300 words, an unknown slot or a missing field is refused and nothing is stored; a complete one gets A10', async () => {
  const { token } = await login('studentB');
  const before = await stored();
  const tooLong = Array.from({ length: 301 }, (_, i) => 'từ' + i).join(' ');
  const refused = await apply(token, form({ motivation: tooLong, slotIds: '["slot-pm9"]', studentName: undefined }));
  assert.equal(refused.status, 400);
  assert.equal(refused.body.error.code, 'VALIDATION');
  for (const field of ['motivation', 'slotIds', 'studentName']) assert.ok(refused.body.error.fields[field], field);
  assert.deepEqual(await stored(), before);
  const accepted = await apply(token, form({ motivation: Array(300).fill('chữ').join(' ') }));
  assert.equal(accepted.status, 201);
  assert.equal(accepted.body.application.id, 'A10');
  assert.equal(accepted.body.application.applicantId, 'u-studentb');
  assert.equal(accepted.body.application.status, 'submitted');
  assert.equal(Object.hasOwn(accepted.body.application, 'internalNote'), false);
  assert.deepEqual(await stored(), { rows: before.rows + 1, files: before.files + 1 });
});

test('R2 a CV of 5 MB plus one byte is refused with fields.cv; one of exactly 5 MB is accepted', async () => {
  const { token } = await login('studentB');
  const before = await stored();
  const big = await apply(token, form({}, { bytes: pdf(MB5 + 1), name: 'cv.pdf', type: 'application/pdf' }));
  assert.equal(big.status, 400);
  assert.ok(big.body.error.fields.cv);
  assert.deepEqual(await stored(), before);
  const exact = await apply(token, form({}, { bytes: pdf(MB5), name: 'cv.pdf', type: 'application/pdf' }));
  assert.equal(exact.status, 201);
});

test('R3 second application for the same position returns 409 with the id of A01; another position is allowed', async () => {
  const studentA = (await login('studentA')).token;
  const before = await stored();
  const duplicate = await apply(studentA, form({ positionId: 'position-content', studentName: 'Student A' }));
  assert.equal(duplicate.status, 409);
  assert.equal(duplicate.body.error.code, 'DUPLICATE');
  assert.match(duplicate.body.error.fields.positionId, /A01/);
  assert.deepEqual(await stored(), before);
  const studentB = (await login('studentB')).token;
  const again = await apply(studentB, form({ positionId: 'position-content' }));
  assert.equal(again.status, 409);
  assert.match(again.body.error.fields.positionId, /A09/);
  const other = await apply(studentB, form({ positionId: 'position-comms' }));
  assert.equal(other.status, 201, 'a second position of the same campaign is allowed');
  assert.equal(other.body.application.positionId, 'position-comms');
});

test('R4 a decision on A01 leaves A02 as it was and the note stays on A01', async () => {
  const { token } = await login('exec');
  const a02 = (await json('/applications/A02', token)).application;
  const decided = await send('PATCH', '/applications/A01/screening', token, {
    status: 'rejected',
    internalNote: 'Chỉ cho A01.'
  });
  assert.equal(decided.status, 200);
  assert.equal(decided.body.application.status, 'rejected');
  assert.equal(decided.body.application.internalNote, 'Chỉ cho A01.');
  assert.deepEqual((await json('/applications/A02', token)).application, a02);
  const back = await send('PATCH', '/applications/A01/screening', token, { status: 'shortlisted' });
  assert.equal(back.body.application.internalNote, 'Chỉ cho A01.', 'a status change keeps the note');
  assert.equal((await json('/applications/A02', token)).application.internalNote, a02.internalNote);
});

test('S4 studentB cannot read A01, open its CV, list or export applications, or screen; nothing changes', async () => {
  const exec = (await login('exec')).token;
  const studentB = (await login('studentB')).token;
  const a01 = (await json('/applications/A01', exec)).application;
  for (const [method, path, body] of [
    ['GET', '/applications/A01'],
    ['GET', '/applications/A01/cv'],
    ['GET', '/applications'],
    ['GET', '/applications/export'],
    ['PATCH', '/applications/A01/screening', { status: 'rejected' }]
  ]) {
    const response = await send(method, path, studentB, body);
    assert.ok([403, 404].includes(response.status), `${method} ${path} → ${response.status}`);
  }
  assert.deepEqual((await json('/applications/A01', exec)).application, a01);
  assert.deepEqual(
    (await json('/applications/mine', studentB)).applications.map(a => a.id),
    ['A09']
  );
  assert.equal((await get('/applications/A09/cv', studentB)).status, 200);
});

test('S4 without a token a CV is 401; studentA cannot screen; the A01 note is in no answer to Student A', async () => {
  assert.equal((await get('/applications/A01/cv')).status, 401);
  const studentA = (await login('studentA')).token;
  assert.equal((await send('PATCH', '/applications/A02/screening', studentA, { status: 'shortlisted' })).status, 403);
  for (const path of ['/applications/mine', '/applications/A01', '/applications/A02', '/campaigns/current']) {
    const response = await send('GET', path, studentA);
    assert.equal(response.status, 200, path);
    assert.ok(!response.text.includes('internalNote'), path);
    assert.ok(!response.text.includes(NOTE_A01), path);
  }
  const exec = (await login('exec')).token;
  assert.equal((await json('/applications/A01', exec)).application.internalNote, NOTE_A01);
});

test('S5 an HTML file named cv.pdf is refused; a real PDF named ../../index.js is stored under a server-made name', async () => {
  const { token } = await login('studentB');
  const before = await stored();
  const html = Buffer.from('<!doctype html><script>alert("not a CV")</script>');
  const fake = await apply(token, form({}, { bytes: html, name: 'cv.pdf', type: 'application/pdf' }));
  assert.ok([400, 413].includes(fake.status));
  assert.ok(fake.body.error.fields.cv);
  assert.deepEqual(await stored(), before);

  const real = await apply(token, form({}, { bytes: pdf(), name: '../../index.js', type: 'text/javascript' }));
  assert.equal(real.status, 201);
  const id = real.body.application.id;
  const {
    rows: [row]
  } = await db.query('SELECT cv_key::text AS key FROM applications WHERE id=$1', [id]);
  assert.match(row.key, /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
  assert.ok(!real.body.application.cvFileName.includes('/'), 'only the base name is kept for display');

  const cv = await get('/applications/' + id + '/cv', token);
  assert.equal(cv.status, 200);
  assert.equal(cv.headers.get('content-type'), 'application/pdf');
  assert.equal(cv.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(
    Buffer.from(await cv.arrayBuffer())
      .subarray(0, 5)
      .toString('latin1'),
    '%PDF-'
  );
});

test('S1 CSV export keeps the filtered list order across pages, refuses unsupported values and treats input as data', async () => {
  const { token } = await login('exec');
  const query = { status: 'all', sort: 'name' };
  const ids = [];
  for (let page = 1; ; page += 1) {
    const result = await json(
      '/applications?' + new URLSearchParams({ ...query, limit: '2', page: String(page) }),
      token
    );
    ids.push(...result.applications.map(a => a.id));
    if (page >= result.totalPages) break;
  }
  assert.equal(ids.length, 9);
  const csv = await send('GET', '/applications/export?' + new URLSearchParams(query), token);
  assert.equal(csv.status, 200);
  assert.equal(csv.headers.get('content-type'), 'text/csv; charset=utf-8');
  assert.equal(csv.headers.get('content-disposition'), 'attachment; filename="clubflow-applications.csv"');
  const lines = csv.text.replace(/^\uFEFF/, '').split('\r\n');
  assert.deepEqual(
    lines.slice(1).map(line => JSON.parse(line.split(',')[0])),
    ids
  );

  for (const search of ["' OR '1'='1", "A01'; DROP TABLE applications; --"]) {
    const none = await send('GET', '/applications/export?' + new URLSearchParams({ search }), token);
    assert.equal(none.status, 200, search);
    assert.equal(none.text.replace(/^\uFEFF/, '').split('\r\n').length, 1, 'header row only');
  }
  for (const [field, value] of [
    ['sort', 'name; DROP TABLE applications'],
    ['status', "' OR 1=1--"],
    ['page', 'one'],
    ['limit', '51']
  ]) {
    const refused = await send('GET', '/applications/export?' + new URLSearchParams({ [field]: value }), token);
    assert.equal(refused.status, 400, field);
    assert.ok(refused.body.error.fields[field], field);
  }
  assert.equal((await stored()).rows, 9);
  for (const who of ['studentA', 'int-content']) {
    assert.equal((await send('GET', '/applications/export', (await login(who)).token)).status, 403, who);
  }
  assert.equal((await send('GET', '/applications/export')).status, 401);
});

test('S1 CSV export neutralizes cells that a spreadsheet would run as formulas', async () => {
  const studentB = (await login('studentB')).token;
  const created = await apply(
    studentB,
    form({ studentName: '=HYPERLINK("http://attacker.example","Bấm")', major: '+SUM(1,2)' })
  );
  assert.equal(created.status, 201);
  const { token } = await login('exec');
  const csv = await send('GET', '/applications/export?search=A10', token);
  const row = csv.text.replace(/^\uFEFF/, '').split('\r\n')[1];
  assert.ok(row.startsWith('"A10","\'=HYPERLINK('), row);
  assert.ok(row.includes('"\'+SUM(1,2)"'), row);
});
