import { after, before, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, execFile } from 'node:child_process';
import { once } from 'node:events';
import { promisify } from 'node:util';
import { randomBytes, randomUUID } from 'node:crypto';
import { readFile, mkdir, mkdtemp, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import pg from 'pg';
import jwt from 'jsonwebtoken';

const cwd = fileURLToPath(new URL('../', import.meta.url));
const original = JSON.parse(await readFile(new URL('../../mock/data/applications.json', import.meta.url)));
const note = 'A01 screening: verify the writing sample at interview.';
const stats = { total: 9, submitted: 4, shortlisted: 3, rejected: 2, pass: 0, fail: 0, uniqueApplicants: 8 };
const schema = 'test_' + randomUUID().replaceAll('-', '');
const key = randomBytes(32).toString('hex');
let admin, db, env, child, closed, base, uploads;

before(async () => {
  const url = new URL(process.env.DATABASE_URL);
  admin = new pg.Client({ connectionString: url.href });
  await admin.connect();
  await admin.query('CREATE SCHEMA ' + schema);
  url.searchParams.set('options', '-c search_path=' + schema);
  db = new pg.Client({ connectionString: url.href });
  await db.connect();
  const scratch = fileURLToPath(new URL('../../.tmp/', import.meta.url));
  await mkdir(scratch, { recursive: true });
  uploads = await mkdtemp(join(scratch, 'seed-test-'));
  env = { ...process.env, DATABASE_URL: url.href, JWT_SECRET: key, APP_TODAY: '2026-11-30T12:00', UPLOAD_DIR: uploads, PORT: '0' };
  child = spawn(process.execPath, ['src/start.mjs'], { cwd, env, stdio: ['ignore', 'pipe', 'inherit'] });
  closed = once(child, 'exit');
  const [line] = await Promise.race([once(child.stdout, 'data'), closed.then(() => { throw Error('Server exited during startup'); })]);
  base = 'http://127.0.0.1:' + /listening on (\d+)/.exec(String(line))[1];
});

after(async () => {
  if (child) { child.kill(); await closed; }
  await db?.end();
  if (admin) {
    try { await admin.query('DROP SCHEMA IF EXISTS ' + schema + ' CASCADE'); } finally { await admin.end(); }
  }
  if (uploads) await rm(uploads, { recursive: true });
});

const seed = () => promisify(execFile)(process.execPath, ['src/seed.mjs'], { cwd, env });
beforeEach(seed);
async function login(name) {
  const response = await fetch(base + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: name + '@clubflow.test', password: name + '-demo' }) });
  assert.equal(response.status, 200, 'demo sign-in for ' + name);
  return response.json();
}
function get(path, token) {
  return fetch(base + '/api' + path, { headers: token ? { Authorization: 'Bearer ' + token } : {} });
}
async function json(path, token) {
  const response = await get(path, token);
  assert.equal(response.status, 200, path);
  return response.json();
}
function assertPrivate(body) {
  assert.doesNotMatch(JSON.stringify(body), /"internalNote"\s*:/);
  assert.ok(!JSON.stringify(body).includes(note));
}
async function submit(token, email, positionId) {
  const form = new FormData();
  for (const [key, value] of Object.entries({ positionId, studentName: 'Demo Applicant', studentId: '24127002',
    email, year: '2', major: 'Computing', motivation: 'I want to help.', slotIds: 'slot-am1' })) form.set(key, value);
  form.set('cv', new Blob(['%PDF-1.4\nTest PDF fixture'], { type: 'application/pdf' }), 'cv.pdf');
  return fetch(base + '/api/applications', { method: 'POST', headers: { Authorization: 'Bearer ' + token }, body: form });
}

test('Seed preserves PA3 records, all five sign-ins, and the nine-record statistics', async () => {
  for (const [name, role] of Object.entries({ exec: 'executive', studenta: 'applicant', studentb: 'applicant',
    'int-content': 'interviewer', 'int-comms': 'interviewer' })) {
    const { token, user } = await login(name);
    assert.equal(user.role, role);
    const payload = jwt.verify(token, key, { algorithms: ['HS256'] });
    assert.ok(payload.exp > Date.now() / 1000 && payload.exp - payload.iat <= 86400);
  }
  const loginFailure = await fetch(base + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'studentb@clubflow.test', password: 'incorrect' }) });
  assert.equal(loginFailure.status, 401);
  const {token} = await login('exec');
  const list = await json('/applications?sort=oldest', token);
  assert.deepEqual(list.stats, stats);
  assert.deepEqual(list.applications.slice(0, 8), original.map(app => app.id === 'A01' ? {...app, internalNote: note} : app));
  assert.equal(list.applications[8].id, 'A09');
  assert.equal(list.applications[8].status, 'rejected');
  assert.equal(list.applications[8].positionId, 'position-content');
  assert.equal(list.applications[8].applicantId, 'u-studentb');
  const linked = await db.query('SELECT count(*)::int AS n FROM applications a JOIN applicants u ON u.id=a.applicant_id JOIN positions p ON p.id=a.position_id');
  assert.equal(linked.rows[0].n, 9);
  // Isolate each relationship. A bulk reassignment also violates the valid one-application-per-position constraint.
  for (const {id} of list.applications) {
    await assert.rejects(db.query('UPDATE applications SET applicant_id=$1 WHERE id=$2', ['missing-applicant',id]), { code: '23503' });
    await assert.rejects(db.query('UPDATE applications SET position_id=$1 WHERE id=$2', ['missing-position',id]), { code: '23503' });
  }
});

test('S4 Executive sees the exact note; other roles cannot obtain its key or contents', async () => {
  const exec = (await login('exec')).token;
  const a = (await login('studenta')).token;
  const b = (await login('studentb')).token;
  const interviewer = (await login('int-content')).token;
  assert.equal((await json('/applications/A01', exec)).application.internalNote, note);
  for (const [token, id] of [[a,'A01'],[b,'A09']]) {
    assertPrivate(await json('/applications/mine', token));
    assertPrivate(await json('/applications/' + id, token));
    assert.equal((await get('/applications/' + id + '/cv', token)).headers.get('content-type'), 'application/pdf');
  }
  assert.deepEqual((await json('/applications/mine', b)).applications.map(x => x.id), ['A09']);
  for (const path of ['/applications/A01', '/applications/A01/cv', '/applications']) {
    assert.equal((await get(path, b)).status, 403);
  }
  assert.equal((await fetch(base + '/api/applications/A01/cv')).status, 401);
  assert.equal((await get('/applications/A01', interviewer)).status, 403);
  assertPrivate(await json('/interviews', interviewer));
  // Install a confirmed interview directly to exercise the read boundary independently of the scheduling module.
  await db.query(`INSERT INTO interviews (application_id,interviewer_id,room_id,starts_at,ends_at)
    VALUES ('A01','iv-content','room-i23','2026-12-01T09:00','2026-12-01T09:20')`);
  await db.query('UPDATE campaigns SET confirmed=true');
  for (const assessed of [false, true]) {
    if (assessed) await db.query("UPDATE interviews SET assessment=$1 WHERE application_id='A01'", [{summary:'Good interview'}]);
    assertPrivate(await json('/applications/A01', a));
    assertPrivate(await json('/interviews', interviewer));
    const detail = await json('/interviews/A01', interviewer);
    assert.equal(detail.interview.applicationId, 'A01');
    assertPrivate(detail);
    assert.equal((await get('/applications/A01/cv', interviewer)).status, 200);
    assert.equal((await get('/applications/A01/cv', (await login('int-comms')).token)).status, 403);
  }
});

test('Seed restores data and the allocator after real submissions and concurrent requests', async () => {
  const b = (await login('studentb')).token;
  const exec = (await login('exec')).token;
  const originalList = await json('/applications?sort=oldest', exec);
  const responses = await Promise.all([submit(b,'studentb@clubflow.test','position-comms'), submit(b,'studentb@clubflow.test','position-comms')]);
  assert.deepEqual(responses.map(r=>r.status).sort(), [201,409]);
  const created = await responses.find(r=>r.status === 201).json();
  assert.equal(created.application.id, 'A10');
  assertPrivate(created);
  assert.match(await (await get('/applications/A10/cv', b)).text(), /Test PDF fixture/);
  // A second legitimate position becomes available to Student A.
  await db.query("INSERT INTO positions (id,campaign_id,name,department_name) VALUES ('position-events','campaign-media-2026','Events','Events')");
  const next = await submit((await login('studenta')).token, 'studenta@clubflow.test', 'position-events');
  assert.equal(next.status, 201);
  assert.equal((await next.json()).application.id, 'A11');
  await seed();
  await seed();
  assert.deepEqual(await json('/applications?sort=oldest', exec), originalList);
  assert.equal((await get('/applications/A10', b)).status, 404);
  const replay = await submit(b,'studentb@clubflow.test','position-comms');
  assert.equal(replay.status, 201);
  assert.equal((await replay.json()).application.id, 'A10');
});

const campaignPath = '/campaigns/current';
const campaignFixture = JSON.parse(await readFile(new URL('../../mock/data/campaign.json', import.meta.url)));
function writeCampaign(action, campaign, token, id = 'current') {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = 'Bearer ' + token;
  return fetch(base + '/api/campaigns/' + id + '/' + action, {
    method: action === 'draft' ? 'PUT' : 'POST', headers, body: JSON.stringify(campaign)
  });
}

test('R1 invalid publication reports field errors and preserves both draft and public campaign', async () => {
  const token = (await login('exec')).token;
  const original = campaignFixture.published;
  const draft = { ...original, name: '', description: 'Draft visible to the Executive' };
  const invalid = { ...original, name: ' ' };
  const rejected = await writeCampaign('publish', invalid, token);
  assert.equal(rejected.status, 400, 'Publishing a blank campaign name');
  assert.equal((await rejected.json()).error.code, 'VALIDATION');
  assert.equal((await writeCampaign('draft', draft, token)).status, 200);
  for (const [field, change] of [
    ['name', candidate => { candidate.name = ''; }],
    ['departments.0.positions.0.quota', candidate => { candidate.departments[0].positions[0].quota = 0; }],
    ['departments.0.positions', candidate => { candidate.departments[0].positions = []; }],
    ['closesAt', candidate => { candidate.closesAt = candidate.opensAt; }],
    ['closesAt', candidate => { candidate.closesAt = '2026-12-01T09:00'; }]
  ]) {
    const candidate = structuredClone(original);
    change(candidate);
    const response = await writeCampaign('publish', candidate, token);
    assert.equal(response.status, 400, field);
    const {error} = await response.json();
    assert.equal(error.code, 'VALIDATION');
    assert.ok(error.fields[field], field);
    assert.deepEqual((await json(campaignPath + '/draft', token)).campaign, draft);
    assert.deepEqual((await json(campaignPath)).campaign, original);
  }
});

test('R1 saves an incomplete draft privately and publishes a complete campaign to both views', async () => {
  const token = (await login('exec')).token;
  const original = campaignFixture.published;
  const draft = { ...original, name: '', departments: [] };
  const saved = await writeCampaign('draft', draft, token, original.id);
  assert.equal(saved.status, 200);
  const savedView = { campaign: draft, confirmed: false, interviewStartsAt: '2026-12-01T09:00' };
  assert.deepEqual(await saved.json(), savedView);
  assert.deepEqual(await json(campaignPath + '/draft', token), savedView);
  const publicView = await fetch(base + '/api' + campaignPath);
  assert.equal(publicView.status, 200);
  const before = await publicView.json();
  assert.deepEqual(before.campaign, original);
  assert.equal(before.slots.length, 2);
  assert.equal(before.confirmed, false);
  const {rows: [settings]} = await db.query("SELECT setup->'settings'->'assignments' AS assignments FROM campaigns WHERE id=$1", [original.id]);
  assert.deepEqual(settings.assignments, []);

  const revised = structuredClone(original);
  revised.name = 'Recruitment after review';
  revised.departments[1].positions[0].name = 'Community communications';
  const published = await writeCampaign('publish', revised, token);
  assert.equal(published.status, 200);
  assert.deepEqual(await published.json(), { ...savedView, campaign: revised });
  assert.deepEqual((await json(campaignPath)).campaign, revised);
  assert.deepEqual((await json('/campaigns/' + original.id + '/draft', token)).campaign, revised);
  const {rows: [position]} = await db.query('SELECT name FROM positions WHERE id=$1', ['position-comms']);
  assert.equal(position.name, 'Community communications');
});

test('Campaign editor enforces the Executive role, campaign ID and confirmation lock', async () => {
  const original = campaignFixture.published;
  const exec = (await login('exec')).token;
  for (const [token, status] of [[undefined, 401], [(await login('studenta')).token, 403], [(await login('int-content')).token, 403]]) {
    assert.equal((await get(campaignPath + '/draft', token)).status, status);
    for (const action of ['draft', 'publish']) {
      assert.equal((await writeCampaign(action, original, token)).status, status);
    }
  }
  assert.equal((await get('/campaigns/missing/draft', exec)).status, 404);
  await db.query('UPDATE campaigns SET confirmed=true WHERE id=$1', [original.id]);
  for (const action of ['draft', 'publish']) {
    const response = await writeCampaign(action, { ...original, name: 'Locked edit' }, exec);
    assert.equal(response.status, 409);
    assert.equal((await response.json()).error.code, 'LOCKED');
  }
  assert.deepEqual((await json(campaignPath + '/draft', exec)).campaign, original);
  assert.deepEqual((await json(campaignPath)).campaign, original);
});
