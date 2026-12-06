// Hardening of C8–C10 after the audit of 2026-12-07 (findings 1–4, 11, 12). Owner: Nguyễn Thái Cường.
// Real HTTP; every test starts from a fresh seed (http-fixture beforeEach) and sets up through the API only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { base, get, json, login } from './http-fixture.mjs';

const schedulePath = '/campaigns/campaign-media-2026/schedule';
const fullWindow = { date: '2026-12-01', windowStart: '09:00', windowEnd: '11:00', duration: 20 };
const validRows = [
  { applicationId: 'A01', startsAt: '2026-12-01T09:40', roomId: 'room-i23', interviewerId: 'iv-content' },
  { applicationId: 'A02', startsAt: '2026-12-01T10:00', roomId: 'room-i23', interviewerId: 'iv-comms' },
  { applicationId: 'A03', startsAt: '2026-12-01T09:20', roomId: 'room-i23', interviewerId: 'iv-content' },
  { applicationId: 'A04', startsAt: '2026-12-01T09:00', roomId: 'room-i24', interviewerId: 'iv-comms' }
];
const assessment = { rating: 4, recommendation: 'pass', summary: 'Trình bày mạch lạc.' };

/** `body` is sent as JSON; a string is sent as it is. */
function send(method, path, body, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = 'Bearer ' + token;
  return fetch(base + '/api' + path, { method, headers, body: typeof body === 'string' ? body : JSON.stringify(body) });
}
const generate = (body, token) => send('POST', schedulePath + '/generate', body, token);
const save = (rows, token) => send('PUT', schedulePath, typeof rows === 'string' ? rows : { rows }, token);
const confirm = token => send('POST', schedulePath + '/confirm', {}, token);
const assess = (id, body, token) => send('POST', '/interviews/' + id + '/assessment', body, token);
const tokenOf = async name => (await login(name)).token;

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

async function setClock(token, now) {
  assert.deepEqual(await ok(await send('PATCH', '/demo/clock', { now }, token), 'clock ' + now), { now });
}

/** Screening of 04-applications.md, the clock step and the contract rows of 06-schedule.md, saved but not confirmed. */
async function savedSchedule(now = '2026-11-30T22:01') {
  const token = await tokenOf('exec');
  for (const [id, status] of [['A01', 'shortlisted'], ['A05', 'rejected'], ['A07', 'rejected'], ['A08', 'rejected']]) {
    await ok(await send('PATCH', '/applications/' + id + '/screening', { status }, token), 'screen ' + id);
  }
  await setClock(token, now);
  await ok(await generate(fullWindow, token), 'generate');
  await ok(await save(validRows, token), 'save');
  return token;
}
async function confirmedSchedule(now) {
  const token = await savedSchedule(now);
  assert.equal((await ok(await confirm(token), 'confirm')).confirmed, true);
  return token;
}
const listed = async token => (await json('/interviews', token)).interviews.map(item => item.applicationId);

test('S1 a NUL byte in a schedule or interview path id returns 404, not 500', async () => {
  const exec = await tokenOf('exec');
  const content = await tokenOf('int-content');
  await refused(await get('/campaigns/%00/schedule', exec), 404, 'NOT_FOUND', 'GET schedule of campaign %00');
  await refused(await get('/interviews/%00', content), 404, 'NOT_FOUND', 'GET interview %00');
  await refused(await assess('%00', assessment, content), 404, 'NOT_FOUND', 'POST assessment of %00');
  await ok(await get('/campaigns/current/schedule', exec), 'GET schedule of the current campaign');
});

test('R8 a NUL character in the assessment summary returns 400 per field', async () => {
  const exec = await confirmedSchedule();
  await setClock(exec, '2026-12-01T10:00');
  const content = await tokenOf('int-content');
  const error = await refused(await assess('A01', { ...assessment, summary: 'a\u0000b' }, content), 400, 'VALIDATION', 'summary with NUL');
  assert.deepEqual(Object.keys(error.fields), ['summary']);
  assert.equal((await json('/interviews/A01', content)).interview.assessment, null, 'nothing stored');
  const { interview } = await ok(await assess('A01', assessment, content), 'valid assessment', 201);
  assert.equal(interview.assessment.summary, assessment.summary);
});

test('R6 a body that is not an object returns 400 BAD_JSON even after confirmation', async () => {
  const exec = await confirmedSchedule();
  await refused(await generate('[]', exec), 400, 'BAD_JSON', 'generate with []');
  await refused(await save('[]', exec), 400, 'BAD_JSON', 'PUT with []');
  await refused(await save(validRows, exec), 409, 'LOCKED', 'valid PUT after confirmation');
});

test('R6 more rows than Shortlisted applications is refused with one rows error', async () => {
  const exec = await tokenOf('exec');
  for (const [id, status] of [['A01', 'shortlisted'], ['A05', 'rejected'], ['A07', 'rejected'], ['A08', 'rejected']]) {
    await ok(await send('PATCH', '/applications/' + id + '/screening', { status }, exec), 'screen ' + id);
  }
  const generated = await ok(await generate(fullWindow, exec), 'generate');
  const response = await save(Array.from({ length: 10000 }, () => validRows[0]), exec);
  const text = await response.text();
  assert.ok(text.length < 10 * 1024, 'answer under 10 KB, got ' + text.length + ' bytes');
  const error = await refused(new Response(text, { status: response.status }), 400, 'VALIDATION', '10 000 rows');
  assert.deepEqual(Object.keys(error.fields), ['rows']);
  assert.equal(typeof error.fields.rows, 'string');
  assert.deepEqual((await json(schedulePath, exec)).rows, generated.rows, 'the draft is unchanged');
  await ok(await save(validRows, exec), 'valid PUT');
});

test('R7 an application rejected after the draft was saved is not confirmed', async () => {
  const exec = await savedSchedule();
  await ok(await send('PATCH', '/applications/A04/screening', { status: 'rejected' }, exec), 'reject A04 after the save');
  const confirmed = await ok(await confirm(exec), 'confirm');
  assert.deepEqual(confirmed.rows.map(row => row.applicationId), ['A01', 'A02', 'A03']);
  const comms = await tokenOf('int-comms');
  assert.deepEqual(await listed(comms), ['A02']);
  await refused(await get('/interviews/A04', comms), 404, 'NOT_FOUND', 'int-comms opens A04');
  const cv = await get('/applications/A04/cv', comms);
  assert.ok([403, 404].includes(cv.status), 'int-comms CV of A04: expected 403 or 404, got ' + cv.status);
  assert.equal((await json('/applications/A04', exec)).application.interview, null, 'Executive view of A04');
  assert.ok(!(await listed(await tokenOf('int-content'))).includes('A04'), 'int-content list');
});

test('R7 two confirmations at the same time: exactly one succeeds', async () => {
  const exec = await savedSchedule();
  const responses = await Promise.all([confirm(exec), confirm(exec)]);
  const statuses = responses.map(response => response.status).sort();
  assert.deepEqual(statuses, [200, 409]);
  const lost = responses.find(response => response.status === 409);
  await refused(lost, 409, 'LOCKED', 'second confirmation');
  assert.deepEqual(await listed(await tokenOf('int-content')), ['A03', 'A01']);
  assert.deepEqual(await listed(await tokenOf('int-comms')), ['A04', 'A02']);
});

test('R8 two assessments at the same time: exactly one is stored', async () => {
  const exec = await confirmedSchedule();
  await setClock(exec, '2026-12-01T10:00');
  const content = await tokenOf('int-content');
  const responses = await Promise.all([
    assess('A01', { ...assessment, summary: 'Lần gửi thứ nhất.' }, content),
    assess('A01', { ...assessment, rating: 5, summary: 'Lần gửi thứ hai.' }, content)
  ]);
  assert.deepEqual(responses.map(response => response.status).sort(), [201, 409]);
  const won = responses.find(response => response.status === 201);
  const lost = responses.find(response => response.status === 409);
  const { interview } = await won.json();
  await refused(lost, 409, 'ALREADY_ASSESSED', 'second assessment');
  assert.deepEqual((await json('/interviews/A01', content)).interview.assessment, interview.assessment);
});
