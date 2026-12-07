// C8 interview schedule over real HTTP (docs/api/06-schedule.md). Owner: Nguyễn Thái Cường.
// Every test starts from a fresh seed (http-fixture beforeEach) and prepares its data through the API only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { base, get, json, login, restartServer } from './http-fixture.mjs';

const campaignId = 'campaign-media-2026';
const schedulePath = (id = campaignId) => '/campaigns/' + id + '/schedule';
const fullWindow = { date: '2026-12-01', windowStart: '09:00', windowEnd: '11:00', duration: 20 };

const content = { positionId: 'position-content', positionName: 'Sáng tạo nội dung' };
const comms = { positionId: 'position-comms', positionName: 'Truyền thông' };
const studentA = { applicantId: 'u-studenta', studentName: 'Student A' };
const i23 = { roomId: 'room-i23', roomName: 'Phòng I.23 · Nhà I' };
const i24 = { roomId: 'room-i24', roomName: 'Phòng I.24 · Nhà I' };
const linh = { interviewerId: 'iv-content', interviewerName: 'Võ Khánh Linh' };
const nam = { interviewerId: 'iv-comms', interviewerName: 'Đặng Hoài Nam' };
const proposed = { state: 'proposed', reason: null, conflicts: [], warnings: [] };

// The four rows of the contract's successful generate example.
const generatedRows = [
  { applicationId: 'A01', ...studentA, ...content, slotIds: ['slot-am1'],
    startsAt: '2026-12-01T09:00', endsAt: '2026-12-01T09:20', ...i23, ...linh, ...proposed },
  { applicationId: 'A02', ...studentA, ...comms, slotIds: ['slot-am2'],
    startsAt: '2026-12-01T10:00', endsAt: '2026-12-01T10:20', ...i23, ...nam, ...proposed },
  { applicationId: 'A03', applicantId: 'u-app-3', studentName: 'Nguyễn Hoàng Bảo Ngọc', ...content, slotIds: ['slot-am1', 'slot-am2'],
    startsAt: '2026-12-01T09:20', endsAt: '2026-12-01T09:40', ...i23, ...linh, ...proposed },
  { applicationId: 'A04', applicantId: 'u-app-4', studentName: 'Phạm Quốc Bảo', ...comms, slotIds: ['slot-am1'],
    startsAt: '2026-12-01T09:00', endsAt: '2026-12-01T09:20', ...i24, ...nam, ...proposed }
];
// The same placements as a PUT body.
const generatedBody = generatedRows.map(({ applicationId, startsAt, roomId, interviewerId }) => ({ applicationId, startsAt, roomId, interviewerId }));

function send(method, path, body, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = 'Bearer ' + token;
  return fetch(base + '/api' + path, { method, headers, body: JSON.stringify(body) });
}
const generate = (body, token, id) => send('POST', schedulePath(id) + '/generate', body, token);
const save = (rows, token, id) => send('PUT', schedulePath(id), { rows }, token);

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

/** 04-applications.md walkthrough: shortlist A01, reject A05, A07 and A08, then close intake at 22:01. */
async function screenAndCloseIntake() {
  const { token } = await login('exec');
  const decisions = [['A01', 'shortlisted'], ['A05', 'rejected'], ['A07', 'rejected'], ['A08', 'rejected']];
  for (const [id, status] of decisions) {
    const { application } = await ok(await send('PATCH', '/applications/' + id + '/screening', { status }, token), 'screen ' + id);
    assert.equal(application.status, status, id);
  }
  assert.deepEqual(await ok(await send('PATCH', '/demo/clock', { now: '2026-11-30T22:01' }, token), 'clock'), { now: '2026-11-30T22:01' });
  return token;
}

const byId = (rows, id) => rows.find(row => row.applicationId === id);
const overlap = (a, b) => a.startsAt < b.endsAt && b.startsAt < a.endsAt;

test('R5 generate places only Shortlisted applications with an assigned interviewer, a free room and the campaign duration', async () => {
  const token = await screenAndCloseIntake();
  // Leave one application awaiting review so that both excluded statuses are present.
  await ok(await send('PATCH', '/applications/A08/screening', { status: 'submitted' }, token), 'A08 back to submitted');
  const body = await ok(await generate(fullWindow, token), 'generate');
  assert.deepEqual(body.schedule.settings, fullWindow);
  assert.equal(body.schedule.confirmedAt, null);
  assert.equal(body.schedule.needsRegeneration, false);
  assert.equal(body.confirmed, false);
  assert.deepEqual(body.rows, generatedRows);
  for (const id of ['A05', 'A06', 'A07', 'A09', 'A08']) assert.equal(byId(body.rows, id), undefined, id + ' is not Shortlisted');
  assert.deepEqual(body.review.awaitingReview, ['A08']);
  // The draft is stored: a fresh read shows the same rows.
  assert.deepEqual((await json(schedulePath(), token)).rows, generatedRows);
});

test('R5 every interview of a draft lasts the one campaign duration, which generate writes to C4', async () => {
  const token = await screenAndCloseIntake();
  const minutes = dateTime => Number(dateTime.slice(11, 13)) * 60 + Number(dateTime.slice(14, 16));
  const longer = { ...fullWindow, duration: 30 };
  const body = await ok(await generate(longer, token), 'generate 30');
  assert.deepEqual(body.schedule.settings, longer);
  assert.equal(body.schedule.settings.duration, 30);
  assert.equal(body.defaults.duration, 30);
  assert.equal(body.schedule.needsRegeneration, false);
  const placed = body.rows.filter(row => row.startsAt);
  assert.ok(placed.length > 0, 'at least one row is placed');
  for (const row of placed) {
    assert.equal(row.endsAt.slice(0, 11), row.startsAt.slice(0, 11), row.applicationId + ' same date');
    assert.equal(minutes(row.endsAt) - minutes(row.startsAt), 30, row.applicationId + ' lasts 30 minutes');
  }
  const setup = await json('/campaigns/' + campaignId + '/interview-setup', token);
  assert.equal(setup.settings.duration, 30, 'C4 duration');
  const again = await ok(await generate(fullWindow, token), 'generate 20');
  assert.deepEqual(again.rows, generatedRows);
  assert.equal(again.defaults.duration, 20);
  assert.equal((await json('/campaigns/' + campaignId + '/interview-setup', token)).settings.duration, 20, 'C4 duration back to 20');
});

test('R5 generate never puts the same student in two overlapping interviews', async () => {
  const token = await screenAndCloseIntake();
  const { rows } = await ok(await generate(fullWindow, token), 'generate');
  const a01 = byId(rows, 'A01');
  const a02 = byId(rows, 'A02');
  assert.equal(a01.applicantId, a02.applicantId);
  assert.ok(a01.startsAt && a02.startsAt, 'both applications of Student A are placed');
  assert.equal(overlap(a01, a02), false, 'A01 ' + a01.startsAt + ' and A02 ' + a02.startsAt + ' overlap');
  for (const row of rows) {
    assert.notEqual(row.state, 'conflict', row.applicationId);
    for (const other of rows) {
      if (other === row || !row.startsAt || !other.startsAt || !overlap(row, other)) continue;
      assert.notEqual(row.applicantId, other.applicantId, row.applicationId + '/' + other.applicationId + ' applicant');
      assert.notEqual(row.interviewerId, other.interviewerId, row.applicationId + '/' + other.applicationId + ' interviewer');
      assert.notEqual(row.roomId, other.roomId, row.applicationId + '/' + other.applicationId + ' room');
    }
  }
});

test('R5 an application that cannot be placed is Unassigned with its reason', async () => {
  const token = await screenAndCloseIntake();
  const narrow = { date: '2026-12-01', windowStart: '09:00', windowEnd: '09:20', duration: 20 };
  const { rows, schedule } = await ok(await generate(narrow, token), 'generate narrow window');
  assert.deepEqual(schedule.settings, narrow);
  assert.deepEqual(rows.map(row => [row.applicationId, row.state]),
    [['A01', 'proposed'], ['A02', 'unassigned'], ['A03', 'unassigned'], ['A04', 'proposed']]);
  const unassigned = { startsAt: null, endsAt: null, roomId: null, roomName: null, interviewerId: null, interviewerName: null, state: 'unassigned', conflicts: [], warnings: [] };
  // A02: Student A chose only 10:00–11:00, outside the single 09:00 start.
  assert.deepEqual(byId(rows, 'A02'), { ...generatedRows[1], ...unassigned,
    reason: 'Không có khung giờ chung giữa ứng viên và người phỏng vấn trong khung giờ đã chọn.' });
  // A03: 09:00 fits its windows, but the only Content interviewer already has A01.
  assert.deepEqual(byId(rows, 'A03'), { ...generatedRows[2], ...unassigned,
    reason: 'Không còn người phỏng vấn hoặc phòng trống vào các khung giờ phù hợp.' });
  for (const id of ['A02', 'A03']) {
    const { application } = await json('/applications/' + id, token);
    assert.equal(application.status, 'shortlisted', id + ' stays Shortlisted');
  }
});

test('R5 generate refuses an invalid window or duration with 400 per field', async () => {
  const token = await screenAndCloseIntake();
  const backwards = await refused(await generate({ ...fullWindow, windowStart: '11:00', windowEnd: '09:00' }, token), 400, 'VALIDATION', 'windowEnd before windowStart');
  assert.equal(typeof backwards.fields.windowEnd, 'string');
  const odd = await refused(await generate({ ...fullWindow, duration: 25 }, token), 400, 'VALIDATION', 'duration 25');
  assert.equal(typeof odd.fields.duration, 'string');
  // Refusals store nothing.
  assert.equal((await json(schedulePath(), token)).schedule.settings, null);
  const body = await ok(await generate(fullWindow, token), 'valid generate');
  assert.deepEqual(body.rows, generatedRows);
});

test('R6 moving A01 and A02 both to 09:00–09:20 makes both Conflict naming each other', async () => {
  const token = await screenAndCloseIntake();
  await ok(await generate(fullWindow, token), 'generate');
  const { rows } = await ok(await save([
    { applicationId: 'A01', startsAt: '2026-12-01T09:00', roomId: 'room-i23', interviewerId: 'iv-content' },
    { applicationId: 'A02', startsAt: '2026-12-01T09:00', roomId: 'room-i24', interviewerId: 'iv-comms' },
    { applicationId: 'A03', startsAt: '2026-12-01T09:20', roomId: 'room-i23', interviewerId: 'iv-content' },
    { applicationId: 'A04', startsAt: '2026-12-01T09:20', roomId: 'room-i24', interviewerId: 'iv-comms' }
  ], token), 'save');
  const a01 = byId(rows, 'A01');
  const a02 = byId(rows, 'A02');
  assert.notEqual(a01.interviewerId, a02.interviewerId);
  assert.notEqual(a01.roomId, a02.roomId);
  assert.equal(a01.state, 'conflict');
  assert.deepEqual(a01.conflicts, [{ applicationId: 'A02', kind: 'applicant' }]);
  assert.equal(a01.reason, 'Trùng ứng viên với A02.');
  assert.equal(a02.state, 'conflict');
  assert.deepEqual(a02.conflicts, [{ applicationId: 'A01', kind: 'applicant' }]);
  assert.equal(a02.reason, 'Trùng ứng viên với A01.');
  // A02 sits outside Student A's 10:00–11:00 window: a warning, not a conflict label.
  assert.deepEqual(a02.warnings, [{ kind: 'applicant-availability', message: 'Ngoài khung giờ ứng viên đã chọn.' }]);
  assert.deepEqual(a01.warnings, []);
  for (const id of ['A03', 'A04']) assert.equal(byId(rows, id).state, 'proposed', id);
});

test('R6 one interviewer given two interviews at once makes both Conflict', async () => {
  const token = await screenAndCloseIntake();
  await ok(await generate(fullWindow, token), 'generate');
  const { rows } = await ok(await save([
    { applicationId: 'A01', startsAt: '2026-12-01T09:00', roomId: 'room-i23', interviewerId: 'iv-content' },
    { applicationId: 'A02', startsAt: '2026-12-01T10:00', roomId: 'room-i23', interviewerId: 'iv-comms' },
    { applicationId: 'A03', startsAt: '2026-12-01T09:00', roomId: 'room-i24', interviewerId: 'iv-content' },
    { applicationId: 'A04', startsAt: '2026-12-01T09:20', roomId: 'room-i24', interviewerId: 'iv-comms' }
  ], token), 'save');
  const a01 = byId(rows, 'A01');
  const a03 = byId(rows, 'A03');
  assert.equal(a01.state, 'conflict');
  assert.deepEqual(a01.conflicts, [{ applicationId: 'A03', kind: 'interviewer' }]);
  assert.equal(a01.reason, 'Trùng người phỏng vấn với A03.');
  assert.equal(a03.state, 'conflict');
  assert.deepEqual(a03.conflicts, [{ applicationId: 'A01', kind: 'interviewer' }]);
  assert.equal(a03.reason, 'Trùng người phỏng vấn với A01.');
  // A04 starts in room I.24 as A03 ends: back-to-back is not an overlap.
  for (const id of ['A02', 'A04']) assert.deepEqual(byId(rows, id).conflicts, [], id);
});

test('R6 one room given two interviews at once makes both Conflict', async () => {
  const token = await screenAndCloseIntake();
  await ok(await generate(fullWindow, token), 'generate');
  const { rows } = await ok(await save([
    { applicationId: 'A01', startsAt: '2026-12-01T09:00', roomId: 'room-i23', interviewerId: 'iv-content' },
    { applicationId: 'A02', startsAt: '2026-12-01T10:00', roomId: 'room-i23', interviewerId: 'iv-comms' },
    { applicationId: 'A03', startsAt: '2026-12-01T09:20', roomId: 'room-i23', interviewerId: 'iv-content' },
    { applicationId: 'A04', startsAt: '2026-12-01T09:00', roomId: 'room-i23', interviewerId: 'iv-comms' }
  ], token), 'save');
  const a01 = byId(rows, 'A01');
  const a04 = byId(rows, 'A04');
  assert.equal(a01.state, 'conflict');
  assert.deepEqual(a01.conflicts, [{ applicationId: 'A04', kind: 'room' }]);
  assert.equal(a01.reason, 'Trùng phòng với A04.');
  assert.equal(a04.state, 'conflict');
  assert.deepEqual(a04.conflicts, [{ applicationId: 'A01', kind: 'room' }]);
  assert.equal(a04.reason, 'Trùng phòng với A01.');
  for (const id of ['A02', 'A03']) assert.equal(byId(rows, id).state, 'proposed', id);
});

test('R6 PUT refuses an interviewer of another position, an unknown room and a start off the draft grid with 400 per row field', async () => {
  const token = await screenAndCloseIntake();
  await ok(await generate(fullWindow, token), 'generate');
  const invalid = [
    { ...generatedBody[0], interviewerId: 'iv-comms' },
    { ...generatedBody[1], roomId: 'room-unknown' },
    { ...generatedBody[2], startsAt: '2026-12-01T09:10' },
    generatedBody[3]
  ];
  const error = await refused(await save(invalid, token), 400, 'VALIDATION', 'invalid rows');
  assert.equal(typeof error.fields['rows.0.interviewerId'], 'string', 'rows.0.interviewerId');
  assert.equal(typeof error.fields['rows.1.roomId'], 'string', 'rows.1.roomId');
  assert.equal(typeof error.fields['rows.2.startsAt'], 'string', 'rows.2.startsAt');
  assert.deepEqual(Object.keys(error.fields).sort(), ['rows.0.interviewerId', 'rows.1.roomId', 'rows.2.startsAt']);
  // The refusal leaves the generated draft unchanged.
  assert.deepEqual((await json(schedulePath(), token)).rows, generatedRows);
  const moved = generatedBody.map(row => row.applicationId === 'A01' ? { ...row, startsAt: '2026-12-01T09:40' } : row);
  const { rows } = await ok(await save(moved, token), 'valid save');
  assert.deepEqual(byId(rows, 'A01'), { ...generatedRows[0], startsAt: '2026-12-01T09:40', endsAt: '2026-12-01T10:00' });
});

test('R6 PUT before any generation returns 409 NO_DRAFT', async () => {
  const token = await screenAndCloseIntake();
  await refused(await save(generatedBody, token), 409, 'NO_DRAFT', 'save before generate');
  const { schedule, rows } = await json(schedulePath(), token);
  assert.equal(schedule.settings, null);
  for (const row of rows) assert.equal(row.reason, 'Chưa có lịch nháp. Hãy tạo lịch nháp.', row.applicationId);
  await ok(await generate(fullWindow, token), 'generate');
  assert.deepEqual((await ok(await save(generatedBody, token), 'save after generate')).rows, generatedRows);
});

test('S4 only the Executive reaches the schedule endpoints', async () => {
  const token = await screenAndCloseIntake();
  const others = [
    [undefined, 401, 'no token'],
    [(await login('studenta')).token, 403, 'studentA'],
    [(await login('int-content')).token, 403, 'int-content']
  ];
  for (const [other, status, who] of others) {
    assert.equal((await get(schedulePath(), other)).status, status, who + ' GET');
    assert.equal((await generate(fullWindow, other)).status, status, who + ' generate');
    assert.equal((await save(generatedBody, other)).status, status, who + ' PUT');
    if (status === 403) await refused(await get(schedulePath(), other), 403, 'FORBIDDEN', who + ' GET error');
  }
  // Nothing was generated by the refused requests.
  const before = await ok(await get(schedulePath(), token), 'exec GET');
  assert.equal(before.schedule.settings, null);
  assert.deepEqual((await ok(await generate(fullWindow, token), 'exec generate')).rows, generatedRows);
  assert.deepEqual((await ok(await save(generatedBody, token, 'current'), 'exec PUT via current')).rows, generatedRows);
  assert.equal((await get(schedulePath('missing'), token)).status, 404, 'unknown campaign');
});

test('R6 a saved schedule survives a server restart', async () => {
  const token = await screenAndCloseIntake();
  await ok(await generate(fullWindow, token), 'generate');
  const moved = generatedBody.map(row => row.applicationId === 'A01' ? { ...row, startsAt: '2026-12-01T09:40' } : row);
  const saved = await ok(await save(moved, token), 'save');
  await restartServer();
  const reread = await json(schedulePath(), token);
  assert.deepEqual(reread.rows, saved.rows);
  assert.deepEqual(reread.schedule, saved.schedule);
  assert.equal(byId(reread.rows, 'A01').startsAt, '2026-12-01T09:40');
});
