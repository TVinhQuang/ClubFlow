// C8–C10: shared scheduling rules and the schedule/interview mock endpoints.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {fileURLToPath} from 'node:url';
import {
  REASONS, assessmentErrors, blockingApplications, evaluateRows, generateRows, scheduleCsv, settingsErrors, startTimes
} from '../shared/schedule.js';

const root = fileURLToPath(new URL('../', import.meta.url));

async function withMock(mode, run) {
  const child = spawn(process.execPath, ['mock/server.mjs'], {
    cwd: root,
    env: {...process.env, MOCK_MODE: mode, PORT: '0'},
    stdio: ['ignore', 'pipe', 'inherit']
  });
  const closed = once(child, 'exit');
  try {
    const [line] = await Promise.race([
      once(child.stdout, 'data'),
      closed.then(() => { throw Error('Mock failed to start'); })
    ]);
    const base = 'http://127.0.0.1:' + /listening on (\d+)/.exec(String(line))[1];
    await run(base);
  } finally {
    child.kill();
    await closed;
  }
}

function client(base) {
  const call = async (token, method, path, body) => {
    const headers = {Authorization: 'Bearer demo-' + token};
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    const res = await fetch(base + path, {method, headers, body: body === undefined ? undefined : JSON.stringify(body)});
    const text = await res.text();
    let data = null;
    try { data = JSON.parse(text); } catch { data = text; }
    return {status: res.status, data};
  };
  return call;
}

// ------------------------------------------------------------ unit fixtures

const slots = [
  {id: 'slot-am1', startsAt: '2026-12-01T09:00', endsAt: '2026-12-01T10:00'},
  {id: 'slot-am2', startsAt: '2026-12-01T10:00', endsAt: '2026-12-01T11:00'}
];
const rooms = [{id: 'room-i23', name: 'Phòng I.23 · Nhà I'}, {id: 'room-i24', name: 'Phòng I.24 · Nhà I'}];
const interviewers = [
  {id: 'iv-content', name: 'Võ Khánh Linh', positionIds: ['position-content'], slotIds: ['slot-am1', 'slot-am2']},
  {id: 'iv-comms', name: 'Đặng Hoài Nam', positionIds: ['position-comms'], slotIds: ['slot-am1', 'slot-am2']}
];
const settings = {date: '2026-12-01', windowStart: '09:00', windowEnd: '11:00', duration: 20};
const entry = (applicationId, applicantId, positionId, slotIds, placement = null) =>
  ({applicationId, applicantId, studentName: applicantId, positionId, positionName: positionId, slotIds, placement});
const at = (time, roomId, interviewerId, duration = 20) => {
  const [h, m] = time.split(':').map(Number);
  const end = h * 60 + m + duration;
  return {startsAt: '2026-12-01T' + time, endsAt: '2026-12-01T' + String(Math.floor(end / 60)).padStart(2, '0') + ':' + String(end % 60).padStart(2, '0'), roomId, interviewerId};
};
const evaluate = (list, extra = {}) => evaluateRows({entries: list, interviewers, rooms, slots, settings, ...extra});
const row = (rows, id) => rows.find(r => r.applicationId === id);

test('settings: field errors for date, window and duration', () => {
  assert.deepEqual(settingsErrors(settings, slots), {});
  assert.deepEqual(Object.keys(settingsErrors({...settings, windowStart: '11:00', windowEnd: '09:00'}, slots)), ['windowEnd']);
  assert.deepEqual(Object.keys(settingsErrors({...settings, date: '2026-12-02'}, slots)), ['date']);
  assert.deepEqual(Object.keys(settingsErrors({...settings, date: '2026-02-30'}, slots)), ['date']);
  assert.deepEqual(Object.keys(settingsErrors({...settings, duration: 25}, slots)), ['duration']);
  assert.deepEqual(Object.keys(settingsErrors({...settings, windowStart: '9:00'}, slots)), ['windowStart']);
  assert.deepEqual(Object.keys(settingsErrors({...settings, windowEnd: '09:10'}, slots)), ['windowEnd']);
  assert.deepEqual(Object.keys(settingsErrors({}, slots)).sort(), ['date', 'duration', 'windowEnd', 'windowStart']);
  assert.deepEqual(startTimes({...settings, windowEnd: '10:00'}), ['2026-12-01T09:00', '2026-12-01T09:20', '2026-12-01T09:40']);
});

test('first-fit follows the contract and never double-books one student', () => {
  const list = [
    entry('A01', 'u-a', 'position-content', ['slot-am1']),
    entry('A02', 'u-a', 'position-comms', ['slot-am1']),
    entry('A03', 'u-b', 'position-content', ['slot-am1', 'slot-am2'])
  ];
  const rows = generateRows({entries: list, interviewers, rooms, slots, settings});
  const a01 = rows.find(r => r.applicationId === 'A01');
  const a02 = rows.find(r => r.applicationId === 'A02');
  assert.equal(a01.startsAt, '2026-12-01T09:00');
  assert.equal(a02.startsAt, '2026-12-01T09:20', 'same student moves to the next free time');
  assert.equal(rows.find(r => r.applicationId === 'A03').startsAt, '2026-12-01T09:20');
  const evaluated = evaluate(list.map(e => ({...e, placement: rows.find(r => r.applicationId === e.applicationId)})));
  assert.ok(evaluated.every(r => r.state === 'proposed'));
});

test('conflicts name each kind, sorted by application then kind', () => {
  const rows = evaluate([
    entry('A01', 'u-a', 'position-content', ['slot-am1'], at('09:00', 'room-i23', 'iv-content')),
    entry('A02', 'u-a', 'position-comms', ['slot-am1'], at('09:10', 'room-i23', 'iv-comms', 20)),
    entry('A03', 'u-b', 'position-content', ['slot-am1'], at('09:00', 'room-i24', 'iv-content'))
  ]);
  assert.deepEqual(row(rows, 'A01').conflicts, [
    {applicationId: 'A02', kind: 'applicant'}, {applicationId: 'A02', kind: 'room'}, {applicationId: 'A03', kind: 'interviewer'}
  ]);
  assert.equal(row(rows, 'A01').reason, 'Trùng ứng viên với A02. Trùng phòng với A02. Trùng người phỏng vấn với A03.');
  assert.equal(row(rows, 'A01').state, 'conflict');
  assert.deepEqual(row(rows, 'A03').conflicts, [{applicationId: 'A01', kind: 'interviewer'}]);
});

test('back-to-back interviews do not overlap', () => {
  const rows = evaluate([
    entry('A01', 'u-a', 'position-content', ['slot-am1'], at('09:20', 'room-i23', 'iv-content')),
    entry('A02', 'u-a', 'position-content', ['slot-am1'], at('09:40', 'room-i23', 'iv-content'))
  ]);
  assert.ok(rows.every(r => r.state === 'proposed' && r.conflicts.length === 0));
});

test('the five unassigned reasons, in the contract order', () => {
  const noIv = evaluate([entry('A01', 'u-a', 'position-events', ['slot-am1'])]);
  assert.equal(noIv[0].reason, REASONS.noInterviewer);
  const noDraft = evaluate([entry('A01', 'u-a', 'position-content', ['slot-am1'])], {settings: null});
  assert.equal(noDraft[0].reason, REASONS.noDraft);
  const noCommon = evaluate([entry('A02', 'u-a', 'position-comms', ['slot-am2'])], {settings: {...settings, windowEnd: '10:00'}});
  assert.equal(noCommon[0].reason, REASONS.noCommonTime);
  const free = evaluate([
    entry('A01', 'u-a', 'position-content', ['slot-am1'], at('09:00', 'room-i23', 'iv-content')),
    entry('A03', 'u-b', 'position-content', ['slot-am1'])
  ]);
  assert.equal(row(free, 'A03').reason, REASONS.freeSlot);
  const narrow = {...settings, windowEnd: '09:40'};
  const full = evaluate([
    entry('A01', 'u-a', 'position-content', ['slot-am1'], at('09:00', 'room-i23', 'iv-content')),
    entry('A02', 'u-c', 'position-content', ['slot-am1'], at('09:20', 'room-i23', 'iv-content')),
    entry('A03', 'u-b', 'position-content', ['slot-am1'])
  ], {settings: narrow});
  assert.equal(row(full, 'A03').reason, REASONS.full);
  assert.ok([noIv, noDraft, noCommon].every(rows => rows[0].state === 'unassigned'));
});

test('availability warnings block confirmation without becoming a Conflict', () => {
  const rows = evaluate([
    entry('A01', 'u-a', 'position-content', ['slot-am1'], at('10:00', 'room-i24', 'iv-content'))
  ], {interviewers: [{...interviewers[0], slotIds: ['slot-am1']}, interviewers[1]]});
  assert.equal(rows[0].state, 'proposed');
  assert.equal(rows[0].reason, null);
  assert.deepEqual(rows[0].warnings.map(w => w.kind), ['applicant-availability', 'interviewer-availability']);
  assert.deepEqual(blockingApplications(rows), {A01:rows[0].warnings.map(w => w.message).join(' ')});
});

test('CSV export starts with the UTF-8 BOM; assessment fields are checked', () => {
  const csv = scheduleCsv(evaluate([entry('A01', 'u-a', 'position-content', ['slot-am1'], at('09:00', 'room-i23', 'iv-content'))]));
  assert.equal(csv.charCodeAt(0), 0xfeff);
  assert.match(csv, /"A01"/);
  assert.equal(csv.split('\r\n').length, 2);
  assert.deepEqual(assessmentErrors({rating: 4, recommendation: 'pass', summary: 'Tốt'}), {});
  assert.deepEqual(Object.keys(assessmentErrors({rating: 6, recommendation: 'maybe', summary: '  '})), ['rating', 'recommendation', 'summary']);
  assert.ok(assessmentErrors({rating: 3, recommendation: 'fail', summary: 'x'.repeat(1001)}).summary);
});

// ------------------------------------------------------------ mock endpoints

const S = '/api/campaigns/current/schedule';
const CAMPAIGN = '/api/campaigns/current';
const SETUP = CAMPAIGN + '/interview-setup';

async function advanceClock(call, now) {
  const result = await call('u-exec', 'PATCH', '/api/demo/clock', {now});
  assert.deepEqual(result, {status:200, data:{now}});
}

async function reviewRemaining(call) {
  for (const id of ['A05', 'A07', 'A08']) {
    assert.equal((await call('u-exec', 'PATCH', '/api/applications/' + id + '/screening', {status:'rejected'})).status, 200);
  }
}

test('valid draft is still blocked until intake is closed and all applications are reviewed', () => withMock('normal', async base => {
  const call = client(base);
  assert.equal((await call('u-exec', 'POST', S + '/generate', settings)).status, 200);
  const open = await call('u-exec', 'POST', S + '/confirm', {});
  assert.equal(open.status, 409);
  assert.equal(open.data.error.code, 'APPLICATIONS_OPEN');

  await advanceClock(call, '2026-11-30T22:01');
  const pending = await call('u-exec', 'POST', S + '/confirm', {});
  assert.equal(pending.status, 409);
  assert.equal(pending.data.error.code, 'REVIEW_INCOMPLETE');
  assert.match(pending.data.error.message, /A01, A05, A07, A08/);
  assert.equal((await call('u-exec', 'GET', S)).data.confirmed, false);
}));

test('C8 uses one duration with C4 and stale placements cannot be saved or confirmed', () => withMock('normal', async base => {
  const call = client(base);
  const generated = await call('u-exec','POST',S + '/generate',{...settings,duration:15});
  assert.equal(generated.status,200);
  const setup = (await call('u-exec','GET',SETUP)).data.settings;
  assert.equal(setup.duration,15);
  assert.equal(generated.data.defaults.duration,15);

  assert.equal((await call('u-exec','PUT',SETUP,{...setup,duration:30})).status,200);
  const stale = (await call('u-exec','GET',S)).data;
  assert.equal(stale.schedule.settings.duration,15);
  assert.equal(stale.schedule.needsRegeneration,true);
  assert.equal(stale.defaults.duration,30);
  for (const [method,path,body] of [['PUT',S,{rows:[]}],['POST',S + '/confirm',{}]]) {
    const refused = await call('u-exec',method,path,body);
    assert.equal(refused.status,409);
    assert.equal(refused.data.error.code,'SCHEDULE_STALE');
  }
  const regenerated = await call('u-exec','POST',S + '/generate',{...settings,duration:30});
  assert.equal(regenerated.status,200);
  assert.equal(regenerated.data.schedule.needsRegeneration,false);
  assert.equal(regenerated.data.schedule.settings.duration,30);
}));

const fixedRows = a01 => [
  {applicationId: 'A01', ...a01},
  {applicationId: 'A02', startsAt: '2026-12-01T10:00', roomId: 'room-i23', interviewerId: 'iv-comms'},
  {applicationId: 'A03', startsAt: '2026-12-01T09:20', roomId: 'room-i23', interviewerId: 'iv-content'},
  {applicationId: 'A04', startsAt: '2026-12-01T09:00', roomId: 'room-i24', interviewerId: 'iv-comms'}
];

test('demo: conflict on Student A blocks confirmation, the fix confirms and locks everything', () => withMock('normal', async base => {
  const call = client(base);
  assert.equal((await call('u-exec', 'PATCH', '/api/applications/A01/screening', {status: 'shortlisted'})).status, 200);
  const generated = await call('u-exec', 'POST', S + '/generate', settings);
  assert.equal(generated.status, 200);
  assert.deepEqual(generated.data.rows.map(r => [r.applicationId, r.startsAt, r.roomId, r.state]), [
    ['A01', '2026-12-01T09:00', 'room-i23', 'proposed'], ['A02', '2026-12-01T10:00', 'room-i23', 'proposed'],
    ['A03', '2026-12-01T09:20', 'room-i23', 'proposed'], ['A04', '2026-12-01T09:00', 'room-i24', 'proposed']
  ]);

  const clash = await call('u-exec', 'PUT', S, {rows: fixedRows({startsAt: '2026-12-01T10:00', roomId: 'room-i24', interviewerId: 'iv-content'})});
  assert.equal(clash.status, 200);
  assert.deepEqual(row(clash.data.rows, 'A01').conflicts, [{applicationId: 'A02', kind: 'applicant'}]);
  assert.deepEqual(row(clash.data.rows, 'A02').conflicts, [{applicationId: 'A01', kind: 'applicant'}]);

  const refused = await call('u-exec', 'POST', S + '/confirm', {});
  assert.equal(refused.status, 409);
  assert.equal(refused.data.error.code, 'SCHEDULE_NOT_READY');
  assert.deepEqual(Object.keys(refused.data.error.fields), ['A01', 'A02']);
  const still = await call('u-exec', 'GET', S);
  assert.equal(still.data.confirmed, false);
  assert.equal(still.data.schedule.confirmedAt, null);

  assert.equal((await call('u-exec', 'PUT', S, {rows: fixedRows({startsAt: '2026-12-01T09:40', roomId: 'room-i23', interviewerId: 'iv-content'})})).status, 200);
  await advanceClock(call, '2026-11-30T22:01');
  await reviewRemaining(call);
  const confirmed = await call('u-exec', 'POST', S + '/confirm', {});
  assert.equal(confirmed.status, 200);
  assert.equal(confirmed.data.confirmed, true);
  assert.ok(confirmed.data.schedule.confirmedAt);

  const draft = (await call('u-exec', 'GET', '/api/campaigns/current/draft')).data.campaign;
  const setup = (await call('u-exec', 'GET', '/api/campaigns/current/interview-setup')).data.settings;
  for (const [method, path, body] of [
    ['POST', S + '/generate', settings], ['PUT', S, {rows: []}], ['POST', S + '/confirm', {}],
    ['PUT', '/api/campaigns/current/draft', draft], ['PUT', '/api/campaigns/current/interview-setup', setup],
    ['PATCH', '/api/applications/A05/screening', {status: 'shortlisted'}],
    ['PATCH', '/api/applications/A01/screening', {internalNote: 'Locked note'}]
  ]) {
    const res = await call('u-exec', method, path, body);
    assert.equal(res.status, 409, method + ' ' + path);
    assert.equal(res.data.error.code, 'LOCKED', method + ' ' + path);
  }

  const mine = (await call('u-studenta', 'GET', '/api/applications/mine')).data.applications;
  const times = Object.fromEntries(mine.map(a => [a.id, a.interview?.startsAt]));
  assert.deepEqual(times, {A01: '2026-12-01T09:40', A02: '2026-12-01T10:00'});

  const content = (await call('iv-content', 'GET', '/api/interviews')).data;
  assert.deepEqual(content.interviews.map(i => i.applicationId), ['A03', 'A01']);
  assert.ok(content.interviews.every(i => !('email' in i) && !('internalNote' in i)));
  assert.equal((await call('iv-comms', 'GET', '/api/interviews/A01')).status, 403);
  assert.equal((await call('iv-comms', 'GET', '/api/applications/A01/cv')).status, 403);
  assert.equal((await call('iv-content', 'GET', '/api/applications/A05/cv')).status, 403);
  const assignedCv = await fetch(base + '/api/applications/A01/cv', {headers:{Authorization:'Bearer demo-iv-content'}});
  assert.equal(assignedCv.status, 200);
  assert.match(await assignedCv.text(), /startxref\n\d+\n%%EOF/);
  const assessment = {rating: 4, recommendation: 'pass', summary: '  Rõ ràng  '};
  const assessmentPath = '/api/interviews/A01/assessment';
  const early = await call('iv-content', 'POST', assessmentPath, assessment);
  assert.equal(early.status,409);
  assert.equal(early.data.error.code,'INTERVIEW_IN_PROGRESS');
  assert.equal((await call('iv-content','GET','/api/interviews/A01')).data.interview.canAssess,false);
  await advanceClock(call,'2026-12-01T09:59');
  assert.equal((await call('iv-content','POST',assessmentPath,assessment)).status,409);
  await advanceClock(call,'2026-12-01T10:00');
  assert.equal((await call('iv-content','GET','/api/interviews/A01')).data.interview.canAssess,true);
  assert.equal((await call('iv-content','POST',assessmentPath,assessment)).status,201);
  const again = await call('iv-content', 'POST', '/api/interviews/A01/assessment', {rating: 5, recommendation: 'pass', summary: 'Lần hai'});
  assert.equal(again.status, 409);
  assert.equal(again.data.error.code, 'ALREADY_ASSESSED');
  assert.equal((await call('iv-comms', 'POST', '/api/interviews/A01/assessment', {rating: 3, recommendation: 'fail', summary: 'x'})).status, 403);

  const exec = (await call('u-exec', 'GET', '/api/applications/A01')).data.application;
  assert.deepEqual({...exec.assessment, submittedAt: undefined},
    {interviewerId: 'iv-content', interviewerName: 'Võ Khánh Linh', rating: 4, recommendation: 'pass', summary: 'Rõ ràng', submittedAt: undefined});
  const own = (await call('u-studenta', 'GET', '/api/applications/A01')).data.application;
  assert.equal('assessment' in own, false);

  assert.equal((await call('u-exec', 'PATCH', '/api/applications/A01/outcome', {outcome:'pass'})).status, 200);
  assert.equal((await call('u-studenta', 'GET', '/api/applications/A01')).data.application.outcome, null);
  const published = await call('u-exec', 'POST', '/api/applications/outcomes/publish', {applicationIds:['A01']});
  assert.equal(published.data.publishedCount, 1);
  assert.equal((await call('u-studenta', 'GET', '/api/applications/A01')).data.application.outcome, 'pass');
  assert.equal((await call('u-studenta', 'GET', '/api/applications/A02')).data.application.outcome, null);
  const changed = await call('u-exec', 'PATCH', '/api/applications/A01/outcome', {outcome:'fail'});
  assert.equal(changed.status, 409);
  assert.equal(changed.data.error.code, 'OUTCOME_PUBLISHED');
  const inbox = (await call('u-studenta', 'GET', '/api/notifications')).data;
  assert.equal(inbox.unreadCount, 1);
  assert.equal(inbox.notifications[0].applicationId, 'A01');
  assert.equal((await call('u-studenta', 'PATCH', '/api/notifications/' + inbox.notifications[0].id + '/read')).data.notification.read, true);
}));

test('before confirmation: no interviews and no assessment', () => withMock('normal', async base => {
  const call = client(base);
  const list = await call('iv-content', 'GET', '/api/interviews');
  assert.deepEqual(list, {status: 200, data: {interviews: [], confirmed: false}});
  assert.equal((await call('iv-content', 'GET', '/api/interviews/A03')).status, 404);
  assert.equal((await call('iv-content', 'GET', '/api/applications/A03/cv')).status, 403);
  const assessment = {rating: 4, recommendation: 'pass', summary: 'Tốt'};
  // 07-interviews.md (2026-12-07, S4): before confirmation only the interviewer of the application's
  // saved draft row learns that the schedule is unconfirmed; with no saved row, everyone gets 404.
  const noDraft = await call('iv-content', 'POST', '/api/interviews/A03/assessment', assessment);
  assert.equal(noDraft.status, 404);
  assert.equal(noDraft.data.error.code, 'NOT_FOUND');
  const generated = await call('u-exec', 'POST', S + '/generate', settings);
  assert.equal(generated.status, 200);
  assert.equal(row(generated.data.rows, 'A03').interviewerId, 'iv-content');
  const early = await call('iv-content', 'POST', '/api/interviews/A03/assessment', assessment);
  assert.equal(early.status, 409);
  assert.equal(early.data.error.code, 'NOT_CONFIRMED');
  const other = await call('iv-comms', 'POST', '/api/interviews/A03/assessment', assessment);
  assert.equal(other.status, 404);
  assert.equal(other.data.error.code, 'NOT_FOUND');
  assert.equal((await call('iv-content', 'POST', '/api/interviews/A99/assessment', {})).status, 404);
}));

test('save and generate errors, wrong roles', () => withMock('normal', async base => {
  const call = client(base);
  const noDraft = await call('u-exec', 'PUT', S, {rows: []});
  assert.equal(noDraft.status, 409);
  assert.equal(noDraft.data.error.code, 'NO_DRAFT');
  const unknown = await call('u-exec', 'GET', '/api/campaigns/other/schedule');
  assert.equal(unknown.status, 404);
  const before = await call('u-exec', 'GET', S);
  assert.equal(before.data.rows.length, 3);
  assert.ok(before.data.rows.every(r => r.reason === REASONS.noDraft));

  const bad = await call('u-exec', 'POST', S + '/generate', {date: '2026-12-01', windowStart: '09:00', windowEnd: '11:00', duration: 45});
  assert.deepEqual(Object.keys(bad.data.error.fields), ['duration']);
  assert.equal((await call('u-exec', 'POST', S + '/generate', settings)).status, 200);

  const invalid = await call('u-exec', 'PUT', S, {rows: [
    {applicationId: 'A05', startsAt: '2026-12-01T09:00', roomId: 'room-i23', interviewerId: 'iv-content'},
    {applicationId: 'A02', startsAt: '2026-12-01T09:10', roomId: 'room-i23', interviewerId: 'iv-comms'},
    {applicationId: 'A03', startsAt: '2026-12-01T09:20', roomId: 'room-x', interviewerId: 'iv-content'},
    {applicationId: 'A04', startsAt: '2026-12-01T09:00', roomId: 'room-i24', interviewerId: 'iv-content'}
  ]});
  assert.equal(invalid.status, 400);
  assert.deepEqual(Object.keys(invalid.data.error.fields).sort(),
    ['rows.0.applicationId', 'rows.1.startsAt', 'rows.2.roomId', 'rows.3.interviewerId']);
  assert.deepEqual(Object.keys((await call('u-exec', 'PUT', S, {rows: 'x'})).data.error.fields), ['rows']);

  // A01 is still submitted on this fresh mock; save only A02 and A04, leaving A03 out.
  const removed = await call('u-exec', 'PUT', S, {rows: fixedRows({}).filter(r => ['A02', 'A04'].includes(r.applicationId))});
  assert.equal(removed.status, 200);
  assert.equal(row(removed.data.rows, 'A03').reason, REASONS.freeSlot);

  assert.equal((await call('u-studenta', 'GET', S)).status, 403);
  assert.equal((await call('iv-content', 'POST', S + '/confirm', {})).status, 403);
  assert.equal((await call('u-exec', 'GET', '/api/interviews')).status, 403);
  assert.equal((await call('u-studenta', 'POST', '/api/interviews/A01/assessment', {})).status, 403);
  assert.equal((await fetch(base + S)).status, 401);
}));

test('empty mode keeps the documented shapes', () => withMock('empty', async base => {
  const call = client(base);
  const schedule = await call('u-exec', 'GET', S);
  assert.equal(schedule.status, 200);
  assert.deepEqual(Object.keys(schedule.data), ['schedule', 'defaults', 'rows', 'rooms', 'interviewers', 'slots', 'review', 'confirmed']);
  assert.deepEqual([schedule.data.rows, schedule.data.rooms, schedule.data.review.awaitingReview], [[], [], []]);
  assert.equal(schedule.data.defaults.duration, 20);
  assert.deepEqual((await call('iv-content', 'GET', '/api/interviews')).data, {interviews: [], confirmed: false});
}));
