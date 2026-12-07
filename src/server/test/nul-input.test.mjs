// S1 input validation: a NUL character (\u0000) must be refused before it reaches PostgreSQL, which cannot
// store it in text or jsonb. Covers Quang's auth and campaign routes and Thành's applications, notifications
// and uploads. Each refusal is paired with a valid request to the same route, and the stored state is compared.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { base, db } from './http-fixture.mjs';

const NUL = '\u0000';
const PASSWORDS = {
  exec: 'exec-demo',
  studentA: 'studenta-demo',
  studentB: 'studentb-demo'
};
async function login(name) {
  const response = await signIn({ email: name.toLowerCase() + '@clubflow.test', password: PASSWORDS[name] });
  assert.equal(response.status, 200, 'demo sign-in for ' + name);
  return response.body.token;
}
function signIn(body) {
  return send('POST', '/auth/login', undefined, body);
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
  let parsed = null;
  try {
    parsed = text ? JSON.parse(text) : null;
  } catch {
    parsed = text;
  }
  return { status: response.status, body: parsed };
}
function refused(response, status, code, label) {
  assert.equal(response.status, status, label + ' → ' + JSON.stringify(response.body));
  assert.equal(response.body?.error?.code, code, label);
  assert.equal(typeof response.body.error.message, 'string', label);
}

// Everything a refused request could have written.
async function snapshot() {
  const query = async sql => (await db.query(sql)).rows;
  return {
    campaigns: await query(
      'SELECT id, draft::text, published::text, setup::text, schedule_draft::text, last_application_no FROM campaigns ORDER BY id'
    ),
    positions: await query('SELECT id, name, department_name, active FROM positions ORDER BY id'),
    applications: await query(
      'SELECT id, status, internal_note, outcome, profile::text, cv_key::text FROM applications ORDER BY id'
    ),
    notifications: await query('SELECT id, read FROM notifications ORDER BY seq')
  };
}

test('S1 a NUL in a path id answers 404 on applications, campaigns and notifications', async () => {
  const exec = await login('exec');
  const studentA = await login('studentA');
  // A notification for Student A, written directly as outcomes.test.mjs does, so that the read route has a success.
  await db.query(
    `INSERT INTO notifications (seq, id, user_id, application_id, title, message, outcome, created_at)
     VALUES (1, 'notif-1', 'u-studenta', 'A01', 'Kết quả', 'Kết quả phỏng vấn đã có.', 'pass', '2026-11-30T12:00')`
  );

  // Valid requests to the same routes.
  assert.equal((await send('GET', '/applications/A01', exec)).status, 200);
  assert.equal((await send('GET', '/applications/A01/cv', exec)).status, 200);
  const draft = await send('GET', '/campaigns/current/draft', exec);
  assert.equal(draft.status, 200);
  const setup = await send('GET', '/campaigns/current/interview-setup', exec);
  assert.equal(setup.status, 200);
  const { duration, roomIds, assignments } = setup.body.settings;
  assert.equal((await send('PATCH', '/notifications/notif-1/read', studentA)).status, 200);
  const before = await snapshot();

  const requests = [
    ['GET', '/applications/%00', exec],
    ['GET', '/applications/A01%00', exec],
    ['GET', '/applications/%00/cv', exec],
    ['PATCH', '/applications/%00/screening', exec, { status: 'shortlisted' }],
    ['PATCH', '/applications/%00/outcome', exec, { outcome: 'pass' }],
    ['GET', '/campaigns/%00/draft', exec],
    ['PUT', '/campaigns/%00/draft', exec, draft.body.campaign],
    ['POST', '/campaigns/%00/publish', exec, draft.body.campaign],
    ['GET', '/campaigns/%00/interview-setup', exec],
    ['PUT', '/campaigns/%00/interview-setup', exec, { duration, roomIds, assignments }],
    ['PATCH', '/notifications/%00/read', studentA],
    ['PATCH', '/notifications/notif-1%00/read', studentA]
  ];
  for (const [method, path, token, body] of requests) {
    refused(await send(method, path, token, body), 404, 'NOT_FOUND', method + ' ' + path);
  }
  assert.deepEqual(await snapshot(), before, 'the refusals change nothing');
});

test('S1 a NUL in a JSON string field answers 400 naming the field', async () => {
  // Sign-in: a NUL in the email is a validation error, not a failed query.
  const nulEmail = await signIn({ email: 'exec@clubflow.test' + NUL, password: PASSWORDS.exec });
  refused(nulEmail, 400, 'VALIDATION', 'sign-in email');
  assert.ok(nulEmail.body.error.fields?.email, 'sign-in names email');
  const exec = await login('exec');

  // Valid requests to the same campaign and screening routes.
  const { campaign } = (await send('GET', '/campaigns/current/draft', exec)).body;
  assert.equal((await send('PUT', '/campaigns/current/draft', exec, campaign)).status, 200);
  assert.equal((await send('PATCH', '/applications/A02/screening', exec, { status: 'shortlisted' })).status, 200);
  const before = await snapshot();

  const position = 'departments.0.positions.0.name';
  const variants = [
    ['name', { ...campaign, name: campaign.name + NUL }],
    ['description', { ...campaign, description: NUL + campaign.description }],
    [position, structuredClone(campaign)]
  ];
  variants[2][1].departments[0].positions[0].name += NUL;
  for (const [field, body] of variants) {
    for (const [method, path] of [
      ['PUT', '/campaigns/current/draft'],
      ['POST', '/campaigns/current/publish']
    ]) {
      const response = await send(method, path, exec, body);
      refused(response, 400, 'VALIDATION', method + ' ' + path + ' with a NUL in ' + field);
      assert.ok(response.body.error.fields?.[field], method + ' ' + path + ' names ' + field);
    }
  }

  const note = await send('PATCH', '/applications/A01/screening', exec, { internalNote: 'Ghi chú' + NUL });
  refused(note, 400, 'VALIDATION', 'screening internalNote');
  assert.ok(note.body.error.fields?.internalNote, 'screening names internalNote');
  assert.deepEqual(await snapshot(), before, 'the refusals change nothing');
});

function pdf(size = 2048) {
  const bytes = Buffer.alloc(size, 0x20);
  bytes.write('%PDF-1.4\n% ClubFlow test CV\n', 0, 'latin1');
  return bytes;
}
function form(overrides = {}, fileName = 'cv.pdf') {
  const values = {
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
  for (const [name, value] of Object.entries(values)) body.append(name, value);
  body.append('cv', new Blob([pdf()], { type: 'application/pdf' }), fileName);
  return body;
}
async function apply(token, body) {
  const response = await fetch(base + '/api/applications', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token },
    body
  });
  const text = await response.text();
  let parsed = text;
  try {
    parsed = JSON.parse(text);
  } catch {
    // A non-JSON answer is reported by the status assertion.
  }
  return { status: response.status, body: parsed };
}
// This run's UPLOAD_DIR is a mkdtemp directory under src/.tmp/ (http-fixture.mjs); find it by a stored key.
async function uploadDirHolding(file) {
  const scratch = fileURLToPath(new URL('../../.tmp/', import.meta.url));
  for (const entry of await readdir(scratch, { withFileTypes: true })) {
    if (!entry.isDirectory() || !entry.name.startsWith('seed-test-')) continue;
    const dir = join(scratch, entry.name);
    if ((await readdir(dir)).includes(file)) return dir;
  }
  assert.fail('no upload directory holds ' + file);
}

test('S1 a NUL in an application form field or CV file name answers 400 and stores nothing', async () => {
  const studentB = await login('studentB');
  const before = await snapshot();

  for (const field of ['studentName', 'studentId', 'email', 'year', 'major', 'motivation']) {
    const value = field === 'email' ? 'studentb@clubflow.test' + NUL : 'Giá trị' + NUL;
    const response = await apply(studentB, form({ [field]: value }));
    refused(response, 400, 'VALIDATION', 'a NUL in ' + field);
    assert.ok(response.body.error.fields?.[field], 'the refusal names ' + field);
  }
  const nulName = await apply(studentB, form({}, 'cv' + NUL + '.pdf'));
  refused(nulName, 400, 'VALIDATION', 'a NUL in the CV file name');
  assert.ok(nulName.body.error.fields?.cv, 'the refusal names cv');
  assert.deepEqual(await snapshot(), before, 'the refusals store no application and use no number');

  // The valid submission to the same route still receives the next number, A10.
  const valid = await apply(studentB, form());
  assert.equal(valid.status, 201, JSON.stringify(valid.body));
  assert.equal(valid.body.application.id, 'A10');
  const { rows } = await db.query(
    'SELECT id, cv_key::text AS key FROM applications WHERE cv_key IS NOT NULL ORDER BY id'
  );
  const a10 = rows.find(row => row.id === 'A10');
  const dir = await uploadDirHolding(a10.key + '.pdf');
  assert.deepEqual(
    (await readdir(dir)).sort(),
    rows.map(row => row.key + '.pdf').sort(),
    'UPLOAD_DIR holds only the stored CVs; no refused file is left behind'
  );
});
