import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { base, db, get, json, login } from './http-fixture.mjs';

const fixture = JSON.parse(await readFile(new URL('../../mock/data/setup.json', import.meta.url)));
const campaignId = 'campaign-media-2026';
const path = (id = 'current') => '/campaigns/' + id + '/interview-setup';

function put(settings, token, id = 'current') {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = 'Bearer ' + token;
  return fetch(base + '/api' + path(id), { method: 'PUT', headers, body: JSON.stringify(settings) });
}

test('C4 rejects 25 minutes and invalid catalog selections without changing saved settings', async () => {
  const { token } = await login('exec');
  const original = fixture.settings;
  const assignment = original.assignments[0];
  const invalid = [
    [{ ...original, duration: 25 }, 'duration'],
    [{ ...original, duration: '20' }, 'duration'],
    [{ ...original, roomIds: [] }, 'roomIds'],
    [{ ...original, roomIds: ['room-i23', 'room-i23'] }, 'roomIds'],
    [{ ...original, roomIds: ['unknown'] }, 'roomIds'],
    [{ duration: 20, roomIds: original.roomIds }, 'assignments'],
    [{ ...original, assignments: [assignment, assignment] }, 'assignments.1.interviewerId'],
    [{ ...original, assignments: [{ ...assignment, interviewerId: 'unknown' }] }, 'assignments.0.interviewerId'],
    [{ ...original, assignments: [{ ...assignment, positionIds: ['unknown'] }] }, 'assignments.0.positionIds'],
    [{ ...original, assignments: [{ ...assignment, slotIds: [] }] }, 'assignments.0.slotIds'],
    [{ ...original, assignments: [{ ...assignment, slotIds: ['slot-am1', 'slot-am1'] }] }, 'assignments.0.slotIds']
  ];
  for (const [settings, field] of invalid) {
    const response = await put(settings, token);
    assert.equal(response.status, 400, field);
    const { error } = await response.json();
    assert.equal(error.code, 'VALIDATION');
    assert.ok(error.fields[field], field);
    assert.deepEqual((await json(path(), token)).settings, original);
  }
});

test('C4 reads the catalogs and draft positions and persists complete replacement settings', async () => {
  const { token } = await login('exec');
  const { campaign } = await json('/campaigns/current/draft', token);
  const initial = { ...fixture, departments: campaign.departments, confirmed: false };
  assert.deepEqual(await json(path(campaignId), token), initial);
  assert.deepEqual(await json(path(), token), initial);
  const newPosition = { ...campaign.departments[0].positions[0], id: 'draft-only' };
  campaign.departments[0].positions.push(newPosition);
  const draft = await fetch(base + '/api/campaigns/current/draft', {
    method: 'PUT', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }, body: JSON.stringify(campaign)
  });
  assert.equal(draft.status, 200);
  const revised = { duration: 15, roomIds: ['room-i24'], assignments: [
    { interviewerId: 'iv-content', positionIds: [newPosition.id], slotIds: ['slot-am2'] }
  ] };
  for (const settings of [revised, { ...revised, duration: 30, assignments: [] }]) {
    const saved = await put(settings, token, campaignId);
    assert.equal(saved.status, 200);
    const expected = { ...fixture, departments: campaign.departments, settings, confirmed: false };
    assert.deepEqual(await saved.json(), expected);
    assert.deepEqual(await json(path(), token), expected);
    const { rows: [row] } = await db.query("SELECT setup->'settings' AS settings FROM campaigns WHERE id=$1", [campaignId]);
    assert.deepEqual(row.settings, settings);
  }
});

test('C4 restricts both routes to the Executive and locks writes after confirmation', async () => {
  const { token } = await login('exec');
  for (const [other, status] of [[undefined, 401], [(await login('studenta')).token, 403], [(await login('int-content')).token, 403]]) {
    assert.equal((await get(path(), other)).status, status);
    assert.equal((await put(fixture.settings, other)).status, status);
  }
  assert.equal((await get(path('missing'), token)).status, 404);
  assert.equal((await put(fixture.settings, token, 'missing')).status, 404);
  await db.query('UPDATE campaigns SET confirmed=true WHERE id=$1', [campaignId]);
  const response = await put({ ...fixture.settings, duration: 30 }, token);
  assert.equal(response.status, 409);
  assert.equal((await response.json()).error.code, 'LOCKED');
  const locked = await json(path(), token);
  assert.equal(locked.confirmed, true);
  assert.deepEqual(locked.settings, fixture.settings);
});

test('C4 preserves a generated draft and marks it stale only after a configuration change', async () => {
  const { token } = await login('exec');
  const { settings } = await json(path(), token);
  // C8 owns generation. Install its saved draft to exercise the C4 side of the handoff.
  const draft = { settings: { duration: 20 }, rows: [{ applicationId: 'A01' }], needsRegeneration: false };
  await db.query('UPDATE campaigns SET schedule_draft=$1 WHERE id=$2', [draft, campaignId]);
  async function readDraft() {
    const { rows: [row] } = await db.query('SELECT schedule_draft FROM campaigns WHERE id=$1', [campaignId]);
    return row.schedule_draft;
  }
  assert.equal((await put(settings, token)).status, 200);
  assert.equal((await put({ ...settings, duration: 25 }, token)).status, 400);
  assert.deepEqual(await readDraft(), draft);
  assert.equal((await put({ ...settings, roomIds: ['room-i24'] }, token)).status, 200);
  assert.deepEqual(await readDraft(), { ...draft, needsRegeneration: true });
  assert.equal((await put(settings, token)).status, 200);
  assert.deepEqual(await readDraft(), { ...draft, needsRegeneration: true });
});
