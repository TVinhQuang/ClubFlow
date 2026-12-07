// C10 interviews and assessments over real HTTP (docs/api/07-interviews.md): R8 (assessment) and the
// interviewer part of S4. Owner: Nguyễn Thái Cường. Every test starts from a fresh seed
// (http-fixture beforeEach) and prepares its data through the API only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { base, get, json, login, restartServer } from './http-fixture.mjs';

const campaignId = 'campaign-media-2026';
const schedulePath = '/campaigns/' + campaignId + '/schedule';
const fullWindow = { date: '2026-12-01', windowStart: '09:00', windowEnd: '11:00', duration: 20 };
const assessPath = id => '/interviews/' + id + '/assessment';

// The rows of the contract's successful confirm walk (06-schedule.md).
const validRows = [
  { applicationId: 'A01', startsAt: '2026-12-01T09:40', roomId: 'room-i23', interviewerId: 'iv-content' },
  { applicationId: 'A02', startsAt: '2026-12-01T10:00', roomId: 'room-i23', interviewerId: 'iv-comms' },
  { applicationId: 'A03', startsAt: '2026-12-01T09:20', roomId: 'room-i23', interviewerId: 'iv-content' },
  { applicationId: 'A04', startsAt: '2026-12-01T09:00', roomId: 'room-i24', interviewerId: 'iv-comms' }
];

const summary = 'Trình bày mạch lạc, bài viết mẫu có góc nhìn riêng.';
const validAssessment = { rating: 4, recommendation: 'pass', summary: '   ' + summary + '  ' };
// The 201 body of the contract, without submittedAt (checked separately).
const assessedA01 = {
  applicationId: 'A01', studentName: 'Student A', positionId: 'position-content', positionName: 'Sáng tạo nội dung', departmentName: 'Ban Nội dung',
  startsAt: '2026-12-01T09:40', endsAt: '2026-12-01T10:00', roomId: 'room-i23', roomName: 'Phòng I.23 · Nhà I', cvFileName: 'StudentA_Content_CV.pdf',
  assessment: { interviewerId: 'iv-content', interviewerName: 'Võ Khánh Linh', rating: 4, recommendation: 'pass', summary },
  canAssess: false, year: 'Năm 2', major: 'Công nghệ thông tin',
  motivation: 'Mình thích viết lách và kể lại những hoạt động sinh viên theo góc nhìn gần gũi. Mong muốn được học hỏi quy trình sản xuất nội dung chuyên nghiệp cùng Ban Nội dung.'
};
const MINUTE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

function send(method, path, body, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = 'Bearer ' + token;
  return fetch(base + '/api' + path, { method, headers, body: JSON.stringify(body) });
}
const assess = (id, body, token) => send('POST', assessPath(id), body, token);

async function ok(response, label, status = 200) {
  assert.equal(response.status, status, label);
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

/** 403 or 404 with the contracted error shape. */
async function deniedOrMissing(response, label) {
  assert.ok([403, 404].includes(response.status), label + ': expected 403 or 404, got ' + response.status);
  const body = await response.json();
  assert.equal(body.error?.code, response.status === 403 ? 'FORBIDDEN' : 'NOT_FOUND', label);
}

async function setClock(token, now) {
  assert.deepEqual(await ok(await send('PATCH', '/demo/clock', { now }, token), 'clock ' + now), { now });
}

/** 04-applications.md screening, the 22:01 clock step and the contract rows of 06-schedule.md, saved but not confirmed. */
async function savedSchedule({ now = '2026-11-30T22:01' } = {}) {
  const { token } = await login('exec');
  for (const [id, status] of [['A01', 'shortlisted'], ['A05', 'rejected'], ['A07', 'rejected'], ['A08', 'rejected']]) {
    await ok(await send('PATCH', '/applications/' + id + '/screening', { status }, token), 'screen ' + id);
  }
  await setClock(token, now);
  await ok(await send('POST', schedulePath + '/generate', fullWindow, token), 'generate');
  await ok(await send('PUT', schedulePath, { rows: validRows }, token), 'save');
  return token;
}
async function confirmSchedule(token) {
  const view = await ok(await send('POST', schedulePath + '/confirm', {}, token), 'confirm');
  assert.equal(view.confirmed, true);
}
async function confirmedSchedule() {
  const token = await savedSchedule();
  await confirmSchedule(token);
  return token;
}

const tokenOf = async name => (await login(name)).token;
const interviewOf = async (id, token) => (await json('/interviews/' + id, token)).interview;

/** Assert the 201 answer of the contract and return its assessment. */
async function assertAssessed(response) {
  const { interview } = await ok(response, 'assessment', 201);
  const { submittedAt, ...assessment } = interview.assessment ?? {};
  assert.match(String(submittedAt), MINUTE, 'submittedAt');
  assert.deepEqual({ ...interview, assessment }, assessedA01);
  return interview.assessment;
}

test('R8 the assigned interviewer submits one assessment after the interview ends', async () => {
  const exec = await confirmedSchedule();
  const content = await tokenOf('int-content');
  await refused(await assess('A01', validAssessment, content), 409, 'INTERVIEW_IN_PROGRESS', 'assess at 22:01 on 30 November');
  assert.equal((await interviewOf('A01', content)).assessment, null, 'nothing stored while in progress');
  await setClock(exec, '2026-12-01T10:00');
  assert.equal((await interviewOf('A01', content)).canAssess, true);
  const invalid = await refused(await assess('A01', { rating: 6, recommendation: 'maybe', summary: '' }, content), 400, 'VALIDATION', 'invalid body');
  assert.deepEqual(Object.keys(invalid.fields).sort(), ['rating', 'recommendation', 'summary']);
  assert.equal((await interviewOf('A01', content)).assessment, null, 'nothing stored after a refused body');
  const first = await assertAssessed(await assess('A01', validAssessment, content));
  await refused(await assess('A01', { rating: 5, recommendation: 'pass', summary: 'Gửi lại lần hai.' }, content), 409, 'ALREADY_ASSESSED', 'second assessment');
  const stored = await interviewOf('A01', content);
  assert.deepEqual(stored.assessment, first, 'the first assessment is unchanged');
  assert.equal(stored.canAssess, false);
});

test('R8 no assessment before the schedule is confirmed', async () => {
  const exec = await savedSchedule({ now: '2026-12-01T10:00' });
  const content = await tokenOf('int-content');
  await refused(await assess('A01', validAssessment, content), 409, 'NOT_CONFIRMED', 'assess before confirmation');
  await confirmSchedule(exec);
  const interview = await interviewOf('A01', content);
  assert.equal(interview.assessment, null, 'nothing stored by the refused request');
  assert.equal(interview.canAssess, true);
  await assertAssessed(await assess('A01', validAssessment, content));
});

test('S4 int-comms cannot read or assess A01', async () => {
  const exec = await confirmedSchedule();
  await setClock(exec, '2026-12-01T10:00');
  const comms = await tokenOf('int-comms');
  const content = await tokenOf('int-content');
  await deniedOrMissing(await get('/interviews/A01', comms), 'int-comms GET interviews/A01');
  await deniedOrMissing(await get('/applications/A01/cv', comms), 'int-comms GET A01 CV');
  await refused(await assess('A01', validAssessment, comms), 403, 'FORBIDDEN', 'int-comms assesses A01');
  const interview = await interviewOf('A01', content);
  assert.equal(interview.assessment, null, 'nothing stored by int-comms');
  assert.equal(interview.canAssess, true);
  await assertAssessed(await assess('A01', validAssessment, content));
});

test('S4 an interviewer lists only the interviews assigned to them', async () => {
  const exec = await savedSchedule();
  const content = await tokenOf('int-content');
  const comms = await tokenOf('int-comms');
  for (const token of [content, comms]) assert.deepEqual(await json('/interviews', token), { interviews: [], confirmed: false });
  await deniedOrMissing(await get('/applications/A01/cv', content), 'int-content CV before confirmation');
  await confirmSchedule(exec);
  const ids = async token => (await json('/interviews', token)).interviews.map(item => item.applicationId).sort();
  assert.deepEqual(await ids(content), ['A01', 'A03']);
  assert.deepEqual(await ids(comms), ['A02', 'A04']);
  const cv = await get('/applications/A01/cv', content);
  assert.equal(cv.status, 200, 'int-content CV after confirmation');
  assert.match(cv.headers.get('content-type') ?? '', /^application\/pdf/);
  assert.equal(Buffer.from(await cv.arrayBuffer()).subarray(0, 5).toString('latin1'), '%PDF-');
  await setClock(exec, '2026-12-01T10:00');
  await assertAssessed(await assess('A01', validAssessment, content));
});

test('R8 an applicant or a missing token cannot submit an assessment', async () => {
  const exec = await confirmedSchedule();
  await setClock(exec, '2026-12-01T10:00');
  await refused(await assess('A01', validAssessment, undefined), 401, 'UNAUTHORIZED', 'no token');
  await refused(await assess('A01', validAssessment, await tokenOf('studenta')), 403, 'FORBIDDEN', 'studentA');
  const content = await tokenOf('int-content');
  assert.equal((await interviewOf('A01', content)).assessment, null, 'nothing stored');
  await assertAssessed(await assess('A01', validAssessment, content));
});

test('R8 an unknown or unscheduled application returns 404', async () => {
  const exec = await confirmedSchedule();
  await setClock(exec, '2026-12-01T10:00');
  const content = await tokenOf('int-content');
  await refused(await assess('A99', validAssessment, content), 404, 'NOT_FOUND', 'A99');
  await refused(await assess('A05', validAssessment, content), 404, 'NOT_FOUND', 'A05 has no interview');
  await assertAssessed(await assess('A01', validAssessment, content));
});

test('R8 the assessment survives a restart and reaches the Executive', async () => {
  const exec = await confirmedSchedule();
  await setClock(exec, '2026-12-01T10:00');
  const content = await tokenOf('int-content');
  const assessment = await assertAssessed(await assess('A01', validAssessment, content));
  await restartServer();
  const interview = await interviewOf('A01', content);
  assert.deepEqual(interview.assessment, assessment);
  assert.equal(interview.canAssess, false);
  assert.deepEqual((await json('/applications/A01', exec)).application.assessment, assessment, 'Executive view');
  const response = await get('/applications/A01', await tokenOf('studenta'));
  assert.equal(response.status, 200);
  const text = await response.text();
  assert.equal(Object.hasOwn(JSON.parse(text).application, 'assessment'), false, 'applicant view has no assessment key');
  assert.ok(!text.includes(summary), 'applicant view does not contain the assessment summary');
});

test('S4 the A01 screening note never reaches an applicant or an interviewer', async () => {
  const { token: exec } = await login('exec');
  const note = (await json('/applications/A01', exec)).application.internalNote;
  assert.equal(typeof note, 'string');
  assert.ok(note.length > 0, 'A01 has a screening note');
  const tokens = { studentA: await tokenOf('studenta'), 'int-content': await tokenOf('int-content'), 'int-comms': await tokenOf('int-comms') };
  const applicantReads = ['/applications/mine', '/applications/A01', '/applications/A02', '/applications/A01/cv', '/campaigns/current', '/notifications'];
  const interviewerReads = ['/interviews', '/interviews/A01', '/interviews/A02', '/interviews/A03', '/interviews/A04',
    '/applications/A01', '/applications/A01/cv', '/campaigns/current', '/notifications'];
  // GET /api/notifications is in 09-notifications.md but not on Express yet: its text is checked, its status is not.
  const mustAnswer = path => path !== '/notifications';
  async function assertNoNote(moment) {
    for (const [name, token] of Object.entries(tokens)) {
      for (const path of name === 'studentA' ? applicantReads : interviewerReads) {
        const response = await get(path, token);
        const label = moment + ' ' + name + ' GET ' + path;
        if (mustAnswer(path)) assert.ok(response.status < 500, label + ': status ' + response.status);
        const text = Buffer.from(await response.arrayBuffer()).toString('utf8');
        assert.ok(!text.includes(note), label + ' contains the screening note');
        assert.ok(!text.includes('internalNote'), label + ' contains internalNote');
      }
    }
  }
  await savedSchedule();
  await assertNoNote('before confirmation');
  await confirmSchedule(exec);
  await assertNoNote('after confirmation');
  await setClock(exec, '2026-12-01T10:00');
  await assertAssessed(await assess('A01', validAssessment, tokens['int-content']));
  await assertNoNote('after the A01 assessment');
});

test("S4 opening another interviewer's confirmed interview returns 403 FORBIDDEN", async () => {
  const exec = await savedSchedule();
  const content = await tokenOf('int-content');
  const comms = await tokenOf('int-comms');
  await refused(await get('/interviews/A01', content), 404, 'NOT_FOUND', 'int-content A01 before confirmation');
  await confirmSchedule(exec);
  await refused(await get('/interviews/A02', content), 403, 'FORBIDDEN', 'int-content opens A02 of int-comms');
  await refused(await get('/interviews/A01', comms), 403, 'FORBIDDEN', 'int-comms opens A01 of int-content');
  await refused(await get('/interviews/A99', content), 404, 'NOT_FOUND', 'unknown application A99');
  await refused(await get('/interviews/A05', content), 404, 'NOT_FOUND', 'A05 has no interview');
  const own = await interviewOf('A01', content);
  assert.equal(own.applicationId, 'A01');
  assert.equal(own.startsAt, '2026-12-01T09:40');
});

test("S4 int-comms submitting A01's assessment before confirmation gets 404 and nothing changes", async () => {
  // 07-interviews.md (2026-12-07): before confirmation, only the interviewer of the saved draft row
  // (int-content for A01) may learn that the schedule is not confirmed; anyone else gets 404.
  const exec = await savedSchedule({ now: '2026-12-01T10:00' });
  const comms = await tokenOf('int-comms');
  const content = await tokenOf('int-content');
  await refused(await assess('A01', validAssessment, comms), 404, 'NOT_FOUND', 'int-comms assesses A01 before confirmation');
  await refused(await assess('A01', validAssessment, content), 409, 'NOT_CONFIRMED', 'int-content assesses A01 before confirmation');
  await confirmSchedule(exec);
  const interview = await interviewOf('A01', content);
  assert.equal(interview.assessment, null, 'nothing stored by the refused requests');
  assert.equal(interview.canAssess, true);
  await assertAssessed(await assess('A01', validAssessment, content));
});
