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
    body: makeForm({ positionId: 'position-events' })
  });
  assert.equal(okRes.status, 201);
  const created = (await okRes.json()).application;
  assert.equal(created.positionId, 'position-events');
  assert.equal(created.status, 'submitted');

  // Duplicate position -> 409 Conflict
  const dupRes = await fetch(`${base}/api/applications`, {
    method: 'POST',
    headers: studentHeaders,
    body: makeForm({ positionId: 'position-events' })
  });
  assert.equal(dupRes.status, 409);

  // Closed campaign -> 409 CAMPAIGN_CLOSED
  const closedCampaign = { ...updatedCampaign, opensAt: '2026-11-01T08:00', closesAt: '2026-11-05T22:00' };
  assert.equal((await fetch(`${base}/api/campaigns/current/publish`, {
    method: 'POST',
    headers: execHeaders,
    body: JSON.stringify(closedCampaign)
  })).status, 200);
  const closedRes = await fetch(`${base}/api/applications`, {
    method: 'POST',
    headers: studentHeaders,
    body: makeForm({ positionId: 'position-events' })
  });
  assert.equal(closedRes.status, 409);
  assert.equal((await closedRes.json()).error.code, 'CAMPAIGN_CLOSED');
}));

test('C6, C7, C11: A01 and A02 stay independent; CV/CSV download; outcomes stay hidden until published', () => withMock('normal', async base => {
  const execHeaders = { Authorization: 'Bearer demo-u-exec', 'Content-Type': 'application/json' };
  const studentHeaders = { Authorization: 'Bearer demo-u-studenta' };

  // Screening A01 to shortlisted must NOT alter A02
  const screenRes = await fetch(`${base}/api/applications/A01/screening`, {
    method: 'PATCH',
    headers: execHeaders,
    body: JSON.stringify({ status: 'shortlisted', internalNote: 'Đạt yêu cầu vòng CV' })
  });
  assert.equal(screenRes.status, 200);

  // Record Pass on A01 without publishing
  const outcomeRes = await fetch(`${base}/api/applications/A01/outcome`, {
    method: 'PATCH',
    headers: execHeaders,
    body: JSON.stringify({ outcome: 'pass' })
  });
  assert.equal(outcomeRes.status, 200);

  // Applicant must NOT see internalNote or unpublished outcome
  const mineBefore = await (await fetch(`${base}/api/applications/mine`, { headers: studentHeaders })).json();
  const a01Before = mineBefore.applications.find(a => a.id === 'A01');
  const a02Before = mineBefore.applications.find(a => a.id === 'A02');
  assert.equal(a01Before.internalNote, undefined);
  assert.equal(a01Before.outcome, null);
  assert.equal(a01Before.outcomePublished, false);
  assert.equal(a02Before.outcome, null);

  // Publish outcome -> Applicant sees Pass + Notification
  const pubRes = await fetch(`${base}/api/applications/outcomes/publish`, {
    method: 'POST',
    headers: execHeaders,
    body: JSON.stringify({ applicationIds: ['A01'] })
  });
  assert.equal(pubRes.status, 200);
  assert.equal((await pubRes.json()).publishedCount, 1);

  const mineAfter = await (await fetch(`${base}/api/applications/mine`, { headers: studentHeaders })).json();
  const a01After = mineAfter.applications.find(a => a.id === 'A01');
  const a02After = mineAfter.applications.find(a => a.id === 'A02');
  assert.equal(a01After.outcome, 'pass');
  assert.equal(a01After.outcomePublished, true);
  assert.equal(a02After.outcome, null);
  assert.equal(a02After.outcomePublished, false);

  // Notification created and can be marked read
  const notifRes = await (await fetch(`${base}/api/notifications`, { headers: studentHeaders })).json();
  assert.equal(notifRes.unreadCount, 1);
  assert.equal(notifRes.notifications[0].applicationId, 'A01');
  const readRes = await fetch(`${base}/api/notifications/${notifRes.notifications[0].id}/read`, {
    method: 'PATCH',
    headers: studentHeaders
  });
  assert.equal(readRes.status, 200);
  assert.equal((await readRes.json()).notification.read, true);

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
  const pdfWrongIv = await fetch(`${base}/api/applications/A01/cv`, { headers: { Authorization: 'Bearer demo-iv-comms' } });
  assert.equal(pdfWrongIv.status, 403);
}));
