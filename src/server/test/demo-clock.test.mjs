import assert from 'node:assert/strict';
import { test } from 'node:test';
import { base, db, json, login, restartServer, seed } from './http-fixture.mjs';

function patchClock(token, body) {
  return fetch(base + '/api/demo/clock', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
    body
  });
}

async function setMinute(token, now) {
  const response = await patchClock(token, JSON.stringify({ now }));
  assert.equal(response.status, 200, 'Executive sets the clock to ' + now);
  assert.deepEqual(await response.json(), { now });
}

async function expectError(response, status, code) {
  assert.equal(response.status, status);
  const { error } = await response.json();
  assert.equal(error.code, code);
  assert.ok(typeof error.message === 'string' && error.message.trim());
  if (code === 'VALIDATION') {
    assert.deepEqual(Object.keys(error.fields), ['now']);
    assert.ok(typeof error.fields.now === 'string' && error.fields.now.trim());
  } else {
    assert.deepEqual(error.fields, {});
  }
}

test('Demo clock accepts an Executive advance and rejects earlier or invalid times', async () => {
  const { token } = await login('exec');
  const minute = '2026-11-30T16:15';
  await setMinute(token, minute);
  for (const body of [{ now: '2026-11-30T16:14' }, { now: '2026-12-32T09:00' }, {}]) {
    await expectError(await patchClock(token, JSON.stringify(body)), 400, 'VALIDATION');
  }
  await expectError(await patchClock(token, '{"now":'), 400, 'BAD_JSON');
  // The preceding minute must still be too early and retrying the exact minute must succeed.
  await expectError(await patchClock(token, '{"now":"2026-11-30T16:14"}'), 400, 'VALIDATION');
  await setMinute(token, minute);
});

test('Demo clock refuses Applicant and Interviewer updates without moving time', async () => {
  const { token } = await login('exec');
  for (const name of ['studentb', 'int-content']) {
    const session = await login(name);
    await expectError(await patchClock(session.token, '{"now":"2026-11-30T22:01"}'), 403, 'FORBIDDEN');
    await setMinute(token, '2026-11-30T12:00');
  }
});

test('Demo clock retains the selected minute across an Express restart', async () => {
  const { token } = await login('exec');
  await setMinute(token, '2026-12-01T10:00');
  await restartServer();
  await expectError(await patchClock(token, '{"now":"2026-12-01T09:59"}'), 400, 'VALIDATION');
  await setMinute(token, '2026-12-01T10:00');
});

test('Demo clock resets to the configured APP_TODAY on each seed', async () => {
  const start = '2026-11-30T14:35';
  for (let run = 0; run < 2; run++) {
    const { token } = await login('exec');
    await setMinute(token, '2026-12-01T10:00');
    await seed(start);
    const seeded = await login('exec');
    await expectError(await patchClock(seeded.token, '{"now":"2026-11-30T14:34"}'), 400, 'VALIDATION');
    await setMinute(seeded.token, start);
  }
});

test('R2 intake accepts submissions at the deadline and refuses them one minute later', async () => {
  const exec = await login('exec');
  const student = await login('studentb');
  const fields = {
    positionId: 'position-comms', studentName: 'Demo Applicant', studentId: '24127002',
    email: 'studentb@clubflow.test', year: '2', major: 'Computing', motivation: 'I want to help.', slotIds: 'slot-am1'
  };
  function submit(token) {
    const form = new FormData();
    for (const [field, value] of Object.entries(fields)) form.set(field, value);
    form.set('cv', new Blob(['%PDF-1.4\nDemo'], { type: 'application/pdf' }), 'cv.pdf');
    return fetch(base + '/api/applications', {
      method: 'POST', headers: { Authorization: 'Bearer ' + token }, body: form
    });
  }
  await setMinute(exec.token, '2026-11-30T22:01');
  await expectError(await submit(student.token), 409, 'CAMPAIGN_CLOSED');
  await seed();
  await setMinute((await login('exec')).token, '2026-11-30T22:00');
  const accepted = await submit((await login('studentb')).token);
  assert.equal(accepted.status, 201);
  assert.equal((await accepted.json()).application.submittedAt, '2026-11-30T22:00');
});

test('Interviewer assessment eligibility changes at the scheduled end minute', async () => {
  const exec = await login('exec');
  const interviewer = await login('int-content');
  // Supply the confirmed interview while the C9 confirmation route is being developed.
  await db.query(`INSERT INTO interviews (application_id, interviewer_id, room_id, starts_at, ends_at)
    VALUES ('A01', 'iv-content', 'room-i23', '2026-12-01T09:40', '2026-12-01T10:00')`);
  await db.query("UPDATE campaigns SET confirmed = true WHERE id = 'campaign-media-2026'");
  await setMinute(exec.token, '2026-12-01T09:59');
  assert.equal((await json('/interviews/A01', interviewer.token)).interview.canAssess, false);
  await setMinute(exec.token, '2026-12-01T10:00');
  assert.equal((await json('/interviews/A01', interviewer.token)).interview.canAssess, true);
});
