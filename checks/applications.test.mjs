import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));

async function withMock(mode, run) {
  const child = spawn(process.execPath, ['mock/server.mjs'], {
    cwd: root,
    env: { ...process.env, MOCK_MODE: mode, PORT: '0' },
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

function makeForm({
  positionId = 'position-events',
  motivation = 'Mình mong muốn đóng góp cho các hoạt động sinh viên của câu lạc bộ.',
  fileName = 'cv.pdf',
  fileType = 'application/pdf',
  fileSize = 1024
} = {}) {
  const fd = new FormData();
  fd.set('positionId', positionId);
  fd.set('studentName', 'Student A');
  fd.set('studentId', '24127001');
  fd.set('email', 'studenta@clubflow.test');
  fd.set('year', 'Năm 2');
  fd.set('major', 'Công nghệ thông tin');
  fd.set('motivation', motivation);
  fd.set('slotIds', JSON.stringify(['slot-am1']));
  const bytes = new Uint8Array(fileSize);
  bytes.set(Buffer.from('%PDF-1.4\n', 'latin1'));
  fd.set('cv', new Blob([bytes], { type: fileType }), fileName);
  return fd;
}

test('C5: applicant submission validates PDF <= 5MB, <= 300 words, duplicate and closed campaign', () => withMock('normal', async base => {
  const execHeaders = { Authorization: 'Bearer demo-u-exec', 'Content-Type': 'application/json' };
  const studentHeaders = { Authorization: 'Bearer demo-u-studenta' };

  // Add a 3rd open position so Student A (who already has A01 & A02) can submit a new application
  const current = (await (await fetch(`${base}/api/campaigns/current`)).json()).campaign;
  const updatedCampaign = {
    ...current,
    departments: [
      ...current.departments,
      {
        id: 'dept-events',
        name: 'Ban Sự kiện',
        positions: [
          { id: 'position-events', name: 'Điều phối sự kiện', quota: 4, description: 'Tổ chức sự kiện.', requirements: 'Nhiệt huyết.' }
        ]
      }
    ]
  };
  assert.equal((await fetch(`${base}/api/campaigns/current/publish`, {
    method: 'POST',
    headers: execHeaders,
    body: JSON.stringify(updatedCampaign)
  })).status, 200);

  // Reject > 300 words
  const tooLong = Array.from({ length: 305 }, (_, i) => `tu${i}`).join(' ');
  const wordRes = await fetch(`${base}/api/applications`, {
    method: 'POST',
    headers: studentHeaders,
    body: makeForm({ motivation: tooLong })
  });
  assert.equal(wordRes.status, 400);
  const wordErr = await wordRes.json();
  assert.ok(wordErr.error.fields.motivation);

  // Reject non-PDF
  const pngRes = await fetch(`${base}/api/applications`, {
    method: 'POST',
    headers: studentHeaders,
    body: makeForm({ fileName: 'cv.png', fileType: 'image/png' })
  });
  assert.equal(pngRes.status, 400);
  assert.ok((await pngRes.json()).error.fields.cv);

  // Reject > 5 MB
  const bigRes = await fetch(`${base}/api/applications`, {
    method: 'POST',
    headers: studentHeaders,
    body: makeForm({ fileSize: 5 * 1024 * 1024 + 10 })
  });
  assert.equal(bigRes.status, 400);

  // Successful submission for 3rd position -> 201 Created
  const okRes = await fetch(`${base}/api/applications`, {
    method: 'POST',
    headers: studentHeaders,
    body: makeForm({ positionId: 'position-events', fileName: 'CV Nguyễn.pdf' })
  });
  assert.equal(okRes.status, 201);
  const created = (await okRes.json()).application;
  assert.equal(created.positionId, 'position-events');
  assert.equal(created.status, 'submitted');
  const cv = await fetch(`${base}/api/applications/${created.id}/cv`, {headers:studentHeaders});
  assert.equal(cv.status, 200);
  assert.match(cv.headers.get('content-disposition'), /filename\*=UTF-8''CV%20Nguy%E1%BB%85n\.pdf/);

  // Duplicate position -> 409 Conflict
  const dupRes = await fetch(`${base}/api/applications`, {
    method: 'POST',
    headers: studentHeaders,
    body: makeForm({ positionId: 'position-events' })
  });
  assert.equal(dupRes.status, 409);

  // Closed campaign -> 409 CAMPAIGN_CLOSED
  assert.equal((await fetch(`${base}/api/demo/clock`, {
    method: 'PATCH',
    headers: execHeaders,
    body: JSON.stringify({now:'2026-11-30T22:01'})
  })).status, 200);
  const closedRes = await fetch(`${base}/api/applications`, {
    method: 'POST',
    headers: studentHeaders,
    body: makeForm({ positionId: 'position-events' })
  });
  assert.equal(closedRes.status, 409);
  assert.equal((await closedRes.json()).error.code, 'CAMPAIGN_CLOSED');
}));

test('C7: a filtered empty list and export have zero application rows', () => withMock('empty', async base => {
  const headers = { Authorization: 'Bearer demo-u-exec' };
  const query = '?status=shortlisted&sort=oldest';
  const response = await fetch(`${base}/api/applications${query}`, {headers});
  assert.equal(response.status, 200);
  const data = await response.json();
  assert.deepEqual(data.applications, []);
  assert.equal(data.total, 0);
  assert.ok(Object.values(data.stats).every(count => count === 0));
  const csv = await fetch(`${base}/api/applications/export${query}`, {headers});
  assert.equal(csv.status, 200);
  assert.equal((await csv.text()).trim().split('\r\n').length, 1);
}));

test('C6 and C7: A01 and A02 stay independent, notes stay private, and CV/CSV download works', () => withMock('normal', async base => {
  const execHeaders = { Authorization: 'Bearer demo-u-exec', 'Content-Type': 'application/json' };
  const studentHeaders = { Authorization: 'Bearer demo-u-studenta' };

  // Screening A01 to shortlisted must NOT alter A02
  const screenRes = await fetch(`${base}/api/applications/A01/screening`, {
    method: 'PATCH',
    headers: execHeaders,
    body: JSON.stringify({ status: 'shortlisted', internalNote: 'Đạt yêu cầu vòng CV' })
  });
  assert.equal(screenRes.status, 200);

  // A shortlist decision does not replace an interview assessment.
  const outcomeRes = await fetch(`${base}/api/applications/A01/outcome`, {
    method: 'PATCH',
    headers: execHeaders,
    body: JSON.stringify({ outcome: 'pass' })
  });
  assert.equal(outcomeRes.status, 409);
  assert.equal((await outcomeRes.json()).error.code, 'ASSESSMENT_REQUIRED');

  // Applicant must NOT see internalNote or unpublished outcome
  const mineBefore = await (await fetch(`${base}/api/applications/mine`, { headers: studentHeaders })).json();
  const a01Before = mineBefore.applications.find(a => a.id === 'A01');
  const a02Before = mineBefore.applications.find(a => a.id === 'A02');
  assert.equal(a01Before.internalNote, undefined);
  assert.equal(a01Before.outcome, null);
  assert.equal(a01Before.outcomePublished, false);
  assert.equal(a02Before.outcome, null);

  assert.equal(a01Before.status, 'shortlisted');
  assert.equal(a02Before.status, 'shortlisted');

  // CSV export returns real CSV bytes
  const csvRes = await fetch(`${base}/api/applications/export`, { headers: execHeaders });
  assert.equal(csvRes.status, 200);
  assert.match(csvRes.headers.get('content-type'), /text\/csv/);
  const csvText = await csvRes.text();
  assert.ok(csvText.includes('A01') && csvText.includes('Nguyễn Hoàng Bảo Ngọc'));

  // CV PDF download allowed for executive and owning applicant, forbidden for unassigned interviewer
  const pdfExec = await fetch(`${base}/api/applications/A01/cv`, { headers: execHeaders });
  assert.equal(pdfExec.status, 200);
  assert.equal(pdfExec.headers.get('content-type'), 'application/pdf');
  assert.match(pdfExec.headers.get('content-disposition'),/^inline;.*filename="A01\.pdf"/);
  assert.match(Buffer.from(await pdfExec.arrayBuffer()).toString('latin1'),/^%PDF-/);
  const pdfWrongIv = await fetch(`${base}/api/applications/A01/cv`, { headers: { Authorization: 'Bearer demo-iv-comms' } });
  assert.equal(pdfWrongIv.status, 403);
}));
