// C9 schedule confirmation and the refusals around it, over real HTTP (docs/api/06-schedule.md).
// Owner: Nguyễn Thái Cường. Every test starts from a fresh seed (http-fixture beforeEach) and
// prepares its data through the API only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { base, get, json, login, restartServer } from './http-fixture.mjs';

const campaignId = 'campaign-media-2026';
const schedulePath = '/campaigns/' + campaignId + '/schedule';
const setupPath = '/campaigns/' + campaignId + '/interview-setup';
const fullWindow = { date: '2026-12-01', windowStart: '09:00', windowEnd: '11:00', duration: 20 };

// The rows of the contract's successful confirm walk (A01 moved to 09:40 in I.23).
const validRows = [
  { applicationId: 'A01', startsAt: '2026-12-01T09:40', roomId: 'room-i23', interviewerId: 'iv-content' },
  { applicationId: 'A02', startsAt: '2026-12-01T10:00', roomId: 'room-i23', interviewerId: 'iv-comms' },
  { applicationId: 'A03', startsAt: '2026-12-01T09:20', roomId: 'room-i23', interviewerId: 'iv-content' },
  { applicationId: 'A04', startsAt: '2026-12-01T09:00', roomId: 'room-i24', interviewerId: 'iv-comms' }
];
// A01 and A02 (both Student A) at 09:00–09:20 in different rooms with different interviewers.
const applicantClash = [
  { applicationId: 'A01', startsAt: '2026-12-01T09:00', roomId: 'room-i23', interviewerId: 'iv-content' },
  { applicationId: 'A02', startsAt: '2026-12-01T09:00', roomId: 'room-i24', interviewerId: 'iv-comms' },
  { applicationId: 'A03', startsAt: '2026-12-01T09:20', roomId: 'room-i23', interviewerId: 'iv-content' },
  { applicationId: 'A04', startsAt: '2026-12-01T09:20', roomId: 'room-i24', interviewerId: 'iv-comms' }
];

// GET /api/interviews after the contract walk (07-interviews.md).
const contentInterviews = [
  { applicationId: 'A03', studentName: 'Nguyễn Hoàng Bảo Ngọc', positionId: 'position-content', positionName: 'Sáng tạo nội dung', departmentName: 'Ban Nội dung',
    startsAt: '2026-12-01T09:20', endsAt: '2026-12-01T09:40', roomId: 'room-i23', roomName: 'Phòng I.23 · Nhà I', cvFileName: 'NguyenHoangBaoNgoc_CV.pdf', assessment: null },
  { applicationId: 'A01', studentName: 'Student A', positionId: 'position-content', positionName: 'Sáng tạo nội dung', departmentName: 'Ban Nội dung',
    startsAt: '2026-12-01T09:40', endsAt: '2026-12-01T10:00', roomId: 'room-i23', roomName: 'Phòng I.23 · Nhà I', cvFileName: 'StudentA_Content_CV.pdf', assessment: null }
];
const commsInterviews = [
  { applicationId: 'A04', studentName: 'Phạm Quốc Bảo', positionId: 'position-comms', positionName: 'Truyền thông', departmentName: 'Ban Truyền thông',
    startsAt: '2026-12-01T09:00', endsAt: '2026-12-01T09:20', roomId: 'room-i24', roomName: 'Phòng I.24 · Nhà I', cvFileName: 'PhamQuocBao_CV.pdf', assessment: null },
  { applicationId: 'A02', studentName: 'Student A', positionId: 'position-comms', positionName: 'Truyền thông', departmentName: 'Ban Truyền thông',
    startsAt: '2026-12-01T10:00', endsAt: '2026-12-01T10:20', roomId: 'room-i23', roomName: 'Phòng I.23 · Nhà I', cvFileName: 'StudentA_Comms_CV.pdf', assessment: null }
];

function send(method, path, body, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = 'Bearer ' + token;
  return fetch(base + '/api' + path, { method, headers, body: typeof body === 'string' ? body : JSON.stringify(body) });
}
const generate = (body, token) => send('POST', schedulePath + '/generate', body, token);
const save = (rows, token) => send('PUT', schedulePath, { rows }, token);
const confirm = token => send('POST', schedulePath + '/confirm', {}, token);
const screen = (id, status, token) => send('PATCH', '/applications/' + id + '/screening', { status }, token);

async function ok(response, label) {
  assert.equal(response.status, 200, label);
  return response.json();
}

/** Assert the contracted error shape and return the error. */
async function refused(response, status, code, label) {
  assert.equal(response.status, status, label);
  const body = await response.json();
  assert.equal(typeof body.error?.message, 'string', label + ': error.message');
  assert.equal(typeof body.error?.fields, 'object', label + ': error.fields');
  assert.ok(body.error.fields !== null && !Array.isArray(body.error.fields), label + ': error.fields is a non-null, non-array object');
  assert.equal(body.error.code, code, label);
  return body.error;
}

/** 04-applications.md screening: shortlist A01, reject A05, A07 and A08. */
async function screenWalkthrough() {
  const { token } = await login('exec');
  for (const [id, status] of [['A01', 'shortlisted'], ['A05', 'rejected'], ['A07', 'rejected'], ['A08', 'rejected']]) {
    const { application } = await ok(await screen(id, status, token), 'screen ' + id);
    assert.equal(application.status, status, id);
  }
  return token;
}
async function closeIntake(token) {
  assert.deepEqual(await ok(await send('PATCH', '/demo/clock', { now: '2026-11-30T22:01' }, token), 'clock'), { now: '2026-11-30T22:01' });
}
async function screenAndCloseIntake() {
  const token = await screenWalkthrough();
  await closeIntake(token);
  return token;
}

/** Generate the full-window draft and save the given rows. */
async function draft(token, rows = validRows) {
  await ok(await generate(fullWindow, token), 'generate');
  return ok(await save(rows, token), 'save');
}

async function interviewsOf(name) {
  const { token } = await login(name);
  return json('/interviews', token);
}

async function assertUnconfirmed(token, expectedRows) {
  const view = await json(schedulePath, token);
  assert.equal(view.confirmed, false, 'confirmed');
  assert.equal(view.schedule.confirmedAt, null, 'confirmedAt');
  if (expectedRows) assert.deepEqual(view.rows, expectedRows);
  assert.deepEqual(await interviewsOf('int-content'), { interviews: [], confirmed: false });
}

test('R7 confirmation is refused while a Conflict remains, naming the applications, and nothing changes', async () => {
  const token = await screenAndCloseIntake();
  const { rows } = await draft(token, applicantClash);
  const error = await refused(await confirm(token), 409, 'SCHEDULE_NOT_READY', 'confirm with a conflict');
  assert.deepEqual(Object.keys(error.fields).sort(), ['A01', 'A02']);
  assert.equal(typeof error.fields.A01, 'string');
  assert.equal(typeof error.fields.A02, 'string');
  await assertUnconfirmed(token, rows);
  await ok(await save(validRows, token), 'save the contract rows');
  const confirmed = await ok(await confirm(token), 'confirm');
  assert.equal(confirmed.confirmed, true);
});

test('R7 confirmation is refused for an Unassigned application or an availability warning', async () => {
  const token = await screenAndCloseIntake();
  await ok(await generate({ ...fullWindow, windowEnd: '09:20' }, token), 'generate narrow window');
  const unassigned = await refused(await confirm(token), 409, 'SCHEDULE_NOT_READY', 'confirm with unassigned rows');
  assert.deepEqual(unassigned.fields, {
    A02: 'Không có khung giờ chung giữa ứng viên và người phỏng vấn trong khung giờ đã chọn.',
    A03: 'Không còn người phỏng vấn hoặc phòng trống vào các khung giờ phù hợp.'
  });
  // A01 at 10:20 is outside Student A's 09:00–10:00 window for A01, without any overlap.
  const outside = validRows.map(row => row.applicationId === 'A01' ? { ...row, startsAt: '2026-12-01T10:20' } : row);
  const { rows } = await draft(token, outside);
  assert.equal(rows.find(row => row.applicationId === 'A01').state, 'proposed');
  const warning = await refused(await confirm(token), 409, 'SCHEDULE_NOT_READY', 'confirm with a warning');
  assert.deepEqual(warning.fields, { A01: 'Ngoài khung giờ ứng viên đã chọn.' });
  await assertUnconfirmed(token, rows);
  await ok(await save(validRows, token), 'save the contract rows');
  assert.equal((await ok(await confirm(token), 'confirm')).confirmed, true);
});

test('R7 confirmation is refused while applications are open', async () => {
  const token = await screenWalkthrough();
  const { rows } = await draft(token);
  const view = await json(schedulePath, token);
  assert.equal(view.review.applicationsClosed, false);
  await refused(await confirm(token), 409, 'APPLICATIONS_OPEN', 'confirm at 12:00 on 30 November');
  await assertUnconfirmed(token, rows);
  await closeIntake(token);
  assert.equal((await ok(await confirm(token), 'confirm after 22:01')).confirmed, true);
});

test('R7 confirmation is refused while an application awaits review', async () => {
  const token = await screenAndCloseIntake();
  const { rows } = await draft(token);
  await ok(await screen('A08', 'submitted', token), 'A08 back to submitted');
  const error = await refused(await confirm(token), 409, 'REVIEW_INCOMPLETE', 'confirm with A08 submitted');
  assert.ok(error.message.includes('A08'), 'message names A08: ' + error.message);
  await assertUnconfirmed(token, rows);
  await ok(await screen('A08', 'rejected', token), 'reject A08');
  assert.equal((await ok(await confirm(token), 'confirm')).confirmed, true);
});

test('R7 confirmation is refused for a stale draft', async () => {
  const token = await screenAndCloseIntake();
  await draft(token);
  const { settings } = await json(setupPath, token);
  await ok(await send('PUT', setupPath, { ...settings, roomIds: ['room-i23'] }, token), 'remove room I.24 in C4');
  assert.equal((await json(schedulePath, token)).schedule.needsRegeneration, true);
  await refused(await confirm(token), 409, 'SCHEDULE_STALE', 'confirm a stale draft');
  await refused(await save(validRows, token), 409, 'SCHEDULE_STALE', 'save a stale draft');
  await assertUnconfirmed(token);
  const regenerated = await ok(await generate(fullWindow, token), 'generate again');
  assert.equal(regenerated.schedule.needsRegeneration, false);
  for (const row of regenerated.rows) assert.equal(row.roomId, 'room-i23', row.applicationId);
  const confirmed = await ok(await confirm(token), 'confirm');
  assert.equal(confirmed.confirmed, true);
});

test('R7 a successful confirmation stores the interviews and survives a restart', async () => {
  const token = await screenAndCloseIntake();
  const { rows } = await draft(token);
  const confirmed = await ok(await confirm(token), 'confirm');
  assert.equal(confirmed.confirmed, true);
  assert.match(String(confirmed.schedule.confirmedAt), /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/, 'confirmedAt is set');
  assert.deepEqual(confirmed.rows, rows);
  for (const row of confirmed.rows) assert.equal(row.state, 'proposed', row.applicationId);
  async function assertConfirmed(label) {
    const view = await json(schedulePath, token);
    assert.equal(view.confirmed, true, label);
    assert.equal(view.schedule.confirmedAt, confirmed.schedule.confirmedAt, label);
    assert.deepEqual(view.rows, rows, label);
    assert.equal((await json('/campaigns/current')).confirmed, true, label + ' public campaign');
    assert.deepEqual(await interviewsOf('int-content'), { interviews: contentInterviews, confirmed: true }, label + ' int-content');
    assert.deepEqual(await interviewsOf('int-comms'), { interviews: commsInterviews, confirmed: true }, label + ' int-comms');
    const { application } = await json('/applications/A01', (await login('studenta')).token);
    assert.equal(application.interview?.startsAt, '2026-12-01T09:40', label + ' A01 startsAt');
    assert.equal(application.interview?.endsAt, '2026-12-01T10:00', label + ' A01 endsAt');
    assert.equal(application.interview?.roomName, 'Phòng I.23 · Nhà I', label + ' A01 room');
  }
  await assertConfirmed('before restart');
  await restartServer();
  await assertConfirmed('after restart');
});

test('R7 after confirmation the campaign, the setup, the applications and the schedule are locked', async () => {
  const token = await screenAndCloseIntake();
  await draft(token);
  await ok(await confirm(token), 'confirm');
  async function snapshot() {
    return {
      schedule: await json(schedulePath, token),
      draft: await json('/campaigns/' + campaignId + '/draft', token),
      published: await json('/campaigns/current'),
      setup: await json(setupPath, token),
      a03: (await json('/applications/A03', token)).application,
      content: await interviewsOf('int-content')
    };
  }
  const before = await snapshot();
  const changedCampaign = { ...before.draft.campaign, name: 'Tên đã đổi sau xác nhận' };
  const writes = [
    ['POST generate', () => generate(fullWindow, token)],
    ['PUT schedule', () => save(validRows.map(row => row.applicationId === 'A01' ? { ...row, startsAt: '2026-12-01T10:20' } : row), token)],
    ['POST confirm again', () => confirm(token)],
    ['PUT draft', () => send('PUT', '/campaigns/' + campaignId + '/draft', changedCampaign, token)],
    ['POST publish', () => send('POST', '/campaigns/' + campaignId + '/publish', changedCampaign, token)],
    ['PUT interview-setup', () => send('PUT', setupPath, { ...before.setup.settings, duration: 30 }, token)],
    ['PATCH A03 screening', () => screen('A03', 'rejected', token)]
  ];
  for (const [label, write] of writes) await refused(await write(), 409, 'LOCKED', label);
  assert.deepEqual(await snapshot(), before);
});

test('S4 only the Executive can confirm the schedule', async () => {
  const token = await screenAndCloseIntake();
  const { rows } = await draft(token);
  await refused(await confirm(undefined), 401, 'UNAUTHORIZED', 'no token');
  for (const name of ['studenta', 'int-content']) {
    await refused(await confirm((await login(name)).token), 403, 'FORBIDDEN', name);
  }
  await assertUnconfirmed(token, rows);
  assert.equal((await ok(await confirm(token), 'exec confirm')).confirmed, true);
});

test('R5 generate with no Shortlisted application returns 409 NO_SHORTLISTED', async () => {
  const token = await screenAndCloseIntake();
  for (const id of ['A01', 'A02', 'A03', 'A04']) await ok(await screen(id, 'rejected', token), 'reject ' + id);
  await refused(await generate(fullWindow, token), 409, 'NO_SHORTLISTED', 'generate without a shortlist');
  assert.equal((await json(schedulePath, token)).schedule.settings, null, 'nothing generated');
  await ok(await screen('A03', 'shortlisted', token), 'shortlist A03 again');
  const { rows } = await ok(await generate(fullWindow, token), 'generate with A03');
  assert.deepEqual(rows.map(row => [row.applicationId, row.state]), [['A03', 'proposed']]);
});

test('R6 broken JSON on generate and PUT returns 400 BAD_JSON, not 500', async () => {
  const token = await screenAndCloseIntake();
  for (const body of ['{"date":', '[]']) {
    await refused(await generate(body, token), 400, 'BAD_JSON', 'generate ' + body);
  }
  assert.equal((await json(schedulePath, token)).schedule.settings, null, 'nothing generated');
  await ok(await generate(fullWindow, token), 'valid generate');
  for (const body of ['{"rows":[', '[]']) {
    await refused(await send('PUT', schedulePath, body, token), 400, 'BAD_JSON', 'PUT ' + body);
  }
  await ok(await save(validRows, token), 'valid PUT');
});
