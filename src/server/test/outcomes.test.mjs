// C11 (owner: Lê Tấn Thành): outcomes, publication (R8) and in-app notifications over real HTTP.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { base, db, restartServer } from './http-fixture.mjs';

const PASSWORDS = {
  exec: 'exec-demo',
  studentA: 'studenta-demo',
  studentB: 'studentb-demo',
  'int-content': 'int-content-demo'
};
const NOTE_A01 = 'A01 screening: verify the writing sample at interview.';
async function login(name) {
  const response = await fetch(base + '/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: name.toLowerCase() + '@clubflow.test', password: PASSWORDS[name] })
  });
  assert.equal(response.status, 200, 'demo sign-in for ' + name);
  return (await response.json()).token;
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
  return { status: response.status, text, body: text ? JSON.parse(text) : null };
}

// Cường's C8–C10 endpoints are not merged yet, so the confirmed schedule and the A01 assessment are written
// directly, as the C10 clock test does: A01 (Content) assessed, A02 (Communications) not yet.
async function confirmedWithAssessment() {
  const exec = await login('exec');
  assert.equal((await send('PATCH', '/applications/A01/screening', exec, { status: 'shortlisted' })).status, 200);
  const assessment = {
    interviewerId: 'iv-content',
    interviewerName: 'Võ Khánh Linh',
    rating: 4,
    recommendation: 'pass',
    summary: 'Trình bày mạch lạc.',
    submittedAt: '2026-12-01T10:05'
  };
  await db.query(
    `INSERT INTO interviews (application_id,interviewer_id,room_id,starts_at,ends_at,assessment) VALUES
    ('A01','iv-content','room-i23','2026-12-01T09:40','2026-12-01T10:00',$1),
    ('A02','iv-comms','room-i23','2026-12-01T10:00','2026-12-01T10:20',NULL)`,
    [assessment]
  );
  await db.query("UPDATE campaigns SET confirmed = true WHERE id = 'campaign-media-2026'");
  return exec;
}

test('R8 an outcome needs a Shortlisted application with an assessment and a pass or fail value', async () => {
  const exec = await confirmedWithAssessment();
  const noAssessment = await send('PATCH', '/applications/A02/outcome', exec, { outcome: 'pass' });
  assert.equal(noAssessment.status, 409);
  assert.equal(noAssessment.body.error.code, 'ASSESSMENT_REQUIRED');
  const notShortlisted = await send('PATCH', '/applications/A09/outcome', exec, { outcome: 'pass' });
  assert.equal(notShortlisted.status, 400);
  assert.ok(notShortlisted.body.error.fields.outcome);
  for (const outcome of ['maybe', 1, null]) {
    const bad = await send('PATCH', '/applications/A01/outcome', exec, { outcome });
    assert.equal(bad.status, 400, String(outcome));
    assert.ok(bad.body.error.fields.outcome);
  }
  assert.equal((await send('PATCH', '/applications/A99/outcome', exec, { outcome: 'pass' })).status, 404);
  assert.equal(
    (await send('PATCH', '/applications/A01/outcome', await login('studentA'), { outcome: 'pass' })).status,
    403
  );
  assert.equal(
    (await send('PATCH', '/applications/A01/outcome', await login('int-content'), { outcome: 'pass' })).status,
    403
  );
  assert.equal((await send('PATCH', '/applications/A01/outcome', undefined, { outcome: 'pass' })).status, 401);
  const saved = await send('PATCH', '/applications/A01/outcome', exec, { outcome: 'pass' });
  assert.equal(saved.status, 200);
  assert.equal(saved.body.application.outcome, 'pass');
  assert.equal(saved.body.application.outcomePublished, false);
  assert.equal(saved.body.application.assessment.rating, 4);
});

test('R8 publishing shows the result to the applicant with one notification; repeating it adds nothing and locks the outcome', async () => {
  const exec = await confirmedWithAssessment();
  const studentA = await login('studentA');
  assert.equal((await send('PATCH', '/applications/A01/outcome', exec, { outcome: 'pass' })).status, 200);
  assert.equal(
    (await send('GET', '/applications/A01', studentA)).body.application.outcome,
    null,
    'hidden until published'
  );
  const published = await send('POST', '/applications/outcomes/publish', exec, { applicationIds: ['A01'] });
  assert.equal(published.status, 200);
  assert.equal(published.body.publishedCount, 1);
  assert.deepEqual(
    published.body.applications.map(a => [a.id, a.outcome, a.outcomePublished]),
    [['A01', 'pass', true]]
  );
  const a01 = (await send('GET', '/applications/A01', studentA)).body.application;
  assert.equal(a01.outcome, 'pass');
  assert.equal(a01.outcomePublished, true);
  const a02 = (await send('GET', '/applications/A02', studentA)).body.application;
  assert.equal(a02.outcome, null);
  assert.equal(a02.outcomePublished, false);
  const notes = (await send('GET', '/notifications', studentA)).body;
  assert.equal(notes.unreadCount, 1);
  assert.deepEqual(
    notes.notifications.map(n => [n.id, n.userId, n.applicationId, n.outcome, n.read]),
    [['notif-1', 'u-studenta', 'A01', 'pass', false]]
  );
  assert.deepEqual((await send('GET', '/notifications', await login('studentB'))).body, {
    notifications: [],
    unreadCount: 0
  });
  const again = await send('POST', '/applications/outcomes/publish', exec, {});
  assert.equal(again.body.publishedCount, 0);
  assert.equal(
    (await send('GET', '/notifications', studentA)).body.notifications.length,
    1,
    'publishing again adds nothing'
  );
  const change = await send('PATCH', '/applications/A01/outcome', exec, { outcome: 'fail' });
  assert.equal(change.status, 409);
  assert.equal(change.body.error.code, 'OUTCOME_PUBLISHED');
});

test('R8 publication checks its body and role, and without applicationIds publishes every saved, assessed outcome', async () => {
  const exec = await confirmedWithAssessment();
  for (const body of [{ applicationIds: 'A01' }, { applicationIds: [1] }]) {
    const bad = await send('POST', '/applications/outcomes/publish', exec, body);
    assert.equal(bad.status, 400);
    assert.ok(bad.body.error.fields.applicationIds);
  }
  const broken = await fetch(base + '/api/applications/outcomes/publish', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + exec, 'Content-Type': 'application/json' },
    body: '{"applicationIds":'
  });
  assert.equal(broken.status, 400);
  assert.equal((await send('POST', '/applications/outcomes/publish', await login('studentA'), {})).status, 403);
  assert.equal((await send('POST', '/applications/outcomes/publish', undefined, {})).status, 401);
  assert.equal(
    (await send('POST', '/applications/outcomes/publish', exec, {})).body.publishedCount,
    0,
    'nothing saved yet'
  );
  await send('PATCH', '/applications/A01/outcome', exec, { outcome: 'fail' });
  const all = await send('POST', '/applications/outcomes/publish', exec, {});
  assert.equal(all.body.publishedCount, 1);
  const note = (await send('GET', '/notifications', await login('studentA'))).body.notifications[0];
  assert.equal(note.outcome, 'fail');
});

test('C11 notifications are read and marked only by their owner and survive a restart without seeding', async () => {
  const exec = await confirmedWithAssessment();
  await send('PATCH', '/applications/A01/outcome', exec, { outcome: 'pass' });
  await send('POST', '/applications/outcomes/publish', exec, { applicationIds: ['A01'] });
  await restartServer({ reseed: false });
  const studentA = await login('studentA');
  const [note] = (await send('GET', '/notifications', studentA)).body.notifications;
  assert.equal(note.id, 'notif-1');
  assert.equal((await send('PATCH', '/notifications/notif-1/read', await login('studentB'))).status, 403);
  assert.equal((await send('PATCH', '/notifications/notif-99/read', studentA)).status, 404);
  assert.equal((await send('GET', '/notifications')).status, 401);
  const read = await send('PATCH', '/notifications/notif-1/read', studentA);
  assert.equal(read.status, 200);
  assert.equal(read.body.notification.read, true);
  assert.equal((await send('GET', '/notifications', studentA)).body.unreadCount, 0);
});

test('S4 after publication the A01 note and the assessment appear in no answer to Student A', async () => {
  const exec = await confirmedWithAssessment();
  await send('PATCH', '/applications/A01/outcome', exec, { outcome: 'pass' });
  await send('POST', '/applications/outcomes/publish', exec, {});
  const studentA = await login('studentA');
  for (const path of ['/notifications', '/applications/mine', '/applications/A01']) {
    const response = await send('GET', path, studentA);
    assert.equal(response.status, 200, path);
    for (const secret of ['internalNote', NOTE_A01, 'assessment', 'Trình bày mạch lạc.'])
      assert.ok(!response.text.includes(secret), `${path}: ${secret}`);
  }
});
