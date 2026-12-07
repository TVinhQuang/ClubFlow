// C8 interview schedule on Express (docs/api/06-schedule.md). Owner: Nguyễn Thái Cường.
// The rules (generation, state, reason, conflicts, warnings, row validation) come from
// shared/schedule.js so that Express and the PA3 mock answer the same way.
// The draft is stored in campaigns.schedule_draft as {settings, rows, savedAt, needsRegeneration};
// rows hold only placed rows. Everything else is computed on each read.
import { Router } from 'express';
import { pool, transaction } from './db.mjs';
import { allow } from './auth.mjs';
import { ApiError, validate } from '../../mock/http.mjs';
import {
  blockingApplications, evaluateRows, generateRows, pickSettings, placeRows, rowsErrors, settingsErrors
} from '../../shared/schedule.js';

export const schedule = Router();
const executive = allow('executive');
// Same identifier rule as outcomes.mjs. Anything else (a NUL byte, quotes, a very long id) is an
// unknown campaign: 404 before any SQL. "current" matches the rule.
const ID = /^[A-Za-z0-9_-]{1,80}$/;
schedule.param('id', (_req, _res, next, id) => {
  next(ID.test(id) ? undefined : new ApiError(404, 'NOT_FOUND', 'Không tìm thấy đợt tuyển.'));
});

// ---- Data access -----------------------------------------------------------------------------

async function loadCampaign(client, id, writing = false) {
  const query = `SELECT id, published, setup, confirmed, schedule_draft FROM campaigns
    WHERE $1 = 'current' OR id = $1 ORDER BY id LIMIT 1`;
  const { rows: [campaign] } = await client.query(writing ? query + ' FOR UPDATE' : query, [id]);
  if (!campaign) throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy đợt tuyển.');
  if (writing && campaign.confirmed) throw new ApiError(409, 'LOCKED', 'Lịch đã xác nhận. Đợt tuyển hiện chỉ đọc.');
  return campaign;
}

/** Applications of the campaign, ascending ID, with what scheduling needs. */
async function loadApplications(client, campaignId) {
  const { rows } = await client.query(
    `SELECT a.id, a.applicant_id, a.position_id, a.status, a.profile, p.name AS position_name
     FROM applications a JOIN positions p ON p.id = a.position_id
     WHERE a.campaign_id = $1 ORDER BY a.id`, [campaignId]);
  return rows;
}

async function demoMinute(client) {
  const { rows: [clock] } = await client.query('SELECT minute FROM demo_clock WHERE singleton');
  return clock?.minute ?? null;
}

async function saveDraft(client, campaignId, draft, setup) {
  if (setup) {
    await client.query('UPDATE campaigns SET schedule_draft = $2, setup = $3 WHERE id = $1', [campaignId, draft, setup]);
  } else {
    await client.query('UPDATE campaigns SET schedule_draft = $2 WHERE id = $1', [campaignId, draft]);
  }
}

// ---- Inputs of the shared rules --------------------------------------------------------------

/** Rooms, assigned interviewers and slots chosen in C4, in C4 order. */
function setupContext(setup) {
  const rooms = setup.settings.roomIds.map(id => setup.rooms.find(room => room.id === id)).filter(Boolean)
    .map(({ id, name }) => ({ id, name }));
  const interviewers = setup.settings.assignments.map(assignment => {
    const person = setup.interviewers.find(iv => iv.id === assignment.interviewerId);
    return person && { id: person.id, name: person.name, positionIds: [...assignment.positionIds], slotIds: [...assignment.slotIds] };
  }).filter(Boolean);
  const slots = setup.slots.map(({ id, startsAt, endsAt }) => ({ id, startsAt, endsAt }));
  return { rooms, interviewers, slots };
}

/** One entry per Shortlisted application, with its stored placement if any. */
function scheduleEntries(applications, draft) {
  const stored = draft?.rows ?? [];
  return applications.filter(app => app.status === 'shortlisted').map(app => {
    const row = stored.find(r => r.applicationId === app.id);
    return {
      applicationId: app.id, applicantId: app.applicant_id, studentName: app.profile.studentName,
      positionId: app.position_id, positionName: app.position_name, slotIds: app.profile.slotIds ?? [],
      placement: row ? { startsAt: row.startsAt, endsAt: row.endsAt, roomId: row.roomId, interviewerId: row.interviewerId } : null
    };
  });
}

function needsRegeneration(campaign) {
  const draft = campaign.schedule_draft;
  return Boolean(draft?.settings && (draft.needsRegeneration || draft.settings.duration !== campaign.setup.settings.duration));
}

function defaults(setup, slots) {
  const sorted = [...slots].sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const date = sorted[0]?.startsAt.slice(0, 10) ?? null;
  const day = sorted.filter(slot => slot.startsAt.slice(0, 10) === date);
  return {
    date,
    windowStart: day.length ? day.map(slot => slot.startsAt.slice(11)).sort()[0] : null,
    windowEnd: day.length ? day.map(slot => slot.endsAt.slice(11)).sort().at(-1) : null,
    duration: setup.settings.duration
  };
}

function review(campaign, applications, minute) {
  const closesAt = campaign.published?.closesAt ?? null;
  return {
    awaitingReview: applications.filter(app => app.status === 'submitted').map(app => app.id),
    closesAt,
    applicationsClosed: Boolean(closesAt && minute) && minute > closesAt
  };
}

/** The GET shape of the contract. */
async function scheduleView(client, campaign) {
  const applications = await loadApplications(client, campaign.id);
  const minute = await demoMinute(client);
  const context = setupContext(campaign.setup);
  const draft = campaign.schedule_draft;
  const settings = draft?.settings ?? null;
  return {
    schedule: { settings, savedAt: draft?.savedAt ?? null, confirmedAt: draft?.confirmedAt ?? null, needsRegeneration: needsRegeneration(campaign) },
    defaults: defaults(campaign.setup, context.slots),
    rows: evaluateRows({ entries: scheduleEntries(applications, draft), ...context, settings }),
    ...context,
    review: review(campaign, applications, minute),
    confirmed: campaign.confirmed
  };
}

/**
 * Replace the confirmed interviews of the campaign with one row per placed schedule row.
 * The DELETE cannot lose an assessment only because confirmation happens once: a confirmed
 * campaign answers 409 LOCKED before this runs (loadCampaign), so no interview exists yet.
 * interviewer_id references users(id): the interviewer IDs of C4 must be the IDs of the
 * interviewer accounts (true for the seed: iv-content, iv-comms), or the INSERT fails.
 */
async function storeInterviews(client, campaignId, rows) {
  await client.query(
    'DELETE FROM interviews WHERE application_id IN (SELECT id FROM applications WHERE campaign_id = $1)', [campaignId]);
  for (const row of rows) {
    await client.query(
      `INSERT INTO interviews (application_id, interviewer_id, room_id, starts_at, ends_at, assessment)
       VALUES ($1, $2, $3, $4, $5, NULL)`,
      [row.applicationId, row.interviewerId, row.roomId, row.startsAt, row.endsAt]);
  }
}

async function markConfirmed(client, campaignId, draft) {
  await client.query('UPDATE campaigns SET schedule_draft = $2, confirmed = true WHERE id = $1', [campaignId, draft]);
}

function requireObject(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new ApiError(400, 'BAD_JSON', 'Cần một đối tượng JSON hợp lệ.');
  return body;
}

// ---- Routes ----------------------------------------------------------------------------------

schedule.get('/:id/schedule', executive, async (req, res) => {
  const campaign = await loadCampaign(pool, req.params.id);
  res.json(await scheduleView(pool, campaign));
});

schedule.post('/:id/schedule/generate', executive, async (req, res) => {
  const body = requireObject(req.body);
  const view = await transaction(async client => {
    const campaign = await loadCampaign(client, req.params.id, true);
    const context = setupContext(campaign.setup);
    validate(settingsErrors(body, context.slots));
    const entries = scheduleEntries(await loadApplications(client, campaign.id), null);
    if (!entries.length) throw new ApiError(409, 'NO_SHORTLISTED', 'Chưa có hồ sơ nào qua vòng CV để xếp lịch.');
    const settings = pickSettings(body);
    const rows = generateRows({ entries, ...context, settings });
    // Contract change 2026-11-30: the chosen duration is the campaign duration in C4 and C8 together.
    const setup = { ...campaign.setup, settings: { ...campaign.setup.settings, duration: settings.duration } };
    const draft = { settings, rows, savedAt: await demoMinute(client), needsRegeneration: false };
    await saveDraft(client, campaign.id, draft, setup);
    return scheduleView(client, { ...campaign, setup, schedule_draft: draft });
  });
  res.json(view);
});

schedule.put('/:id/schedule', executive, async (req, res) => {
  const body = requireObject(req.body);
  const view = await transaction(async client => {
    const campaign = await loadCampaign(client, req.params.id, true);
    const settings = campaign.schedule_draft?.settings;
    if (!settings) throw new ApiError(409, 'NO_DRAFT', 'Hãy tạo lịch nháp trước khi lưu thay đổi.');
    if (needsRegeneration(campaign)) throw new ApiError(409, 'SCHEDULE_STALE', 'Cấu hình phỏng vấn đã đổi. Hãy tạo lại lịch nháp.');
    const entries = scheduleEntries(await loadApplications(client, campaign.id), null);
    // Each Shortlisted application has at most one row: a longer list gets one error, not one per row.
    if (Array.isArray(body.rows) && body.rows.length > entries.length) {
      validate({ rows: 'Số dòng lịch nhiều hơn số hồ sơ đã qua vòng CV.' });
    }
    validate(rowsErrors(body, { entries, ...setupContext(campaign.setup), settings }));
    const draft = { settings, rows: placeRows(body.rows, settings), savedAt: await demoMinute(client), needsRegeneration: false };
    await saveDraft(client, campaign.id, draft);
    return scheduleView(client, { ...campaign, schedule_draft: draft });
  });
  res.json(view);
});

// Order of checks as in the PA3 mock: LOCKED → SCHEDULE_STALE → NO_SHORTLISTED → SCHEDULE_NOT_READY
// → APPLICATIONS_OPEN → REVIEW_INCOMPLETE. A refusal rolls the transaction back, so nothing changes.
schedule.post('/:id/schedule/confirm', executive, async (req, res) => {
  requireObject(req.body);
  const view = await transaction(async client => {
    const campaign = await loadCampaign(client, req.params.id, true);
    if (needsRegeneration(campaign)) throw new ApiError(409, 'SCHEDULE_STALE', 'Cấu hình phỏng vấn đã đổi. Hãy tạo lại lịch nháp.');
    const applications = await loadApplications(client, campaign.id);
    const stored = campaign.schedule_draft;
    const entries = scheduleEntries(applications, stored);
    if (!entries.length) throw new ApiError(409, 'NO_SHORTLISTED', 'Chưa có hồ sơ nào qua vòng CV để xếp lịch.');
    const rows = evaluateRows({ entries, ...setupContext(campaign.setup), settings: stored?.settings ?? null });
    const blocking = blockingApplications(rows);
    if (Object.keys(blocking).length) {
      throw new ApiError(409, 'SCHEDULE_NOT_READY', 'Còn hồ sơ có lịch phỏng vấn chưa hợp lệ.', blocking);
    }
    const minute = await demoMinute(client);
    const progress = review(campaign, applications, minute);
    if (!progress.applicationsClosed) {
      throw new ApiError(409, 'APPLICATIONS_OPEN', 'Chỉ xác nhận lịch sau khi đợt tuyển đóng nhận hồ sơ.');
    }
    if (progress.awaitingReview.length) {
      throw new ApiError(409, 'REVIEW_INCOMPLETE', 'Còn hồ sơ chưa duyệt: ' + progress.awaitingReview.join(', ') + '.');
    }
    // Keep only rows of applications that are still Shortlisted, as the mock does.
    const shortlisted = new Set(entries.map(entry => entry.applicationId));
    const draft = { ...stored, rows: stored.rows.filter(row => shortlisted.has(row.applicationId)), confirmedAt: minute };
    await storeInterviews(client, campaign.id, draft.rows);
    await markConfirmed(client, campaign.id, draft);
    return scheduleView(client, { ...campaign, confirmed: true, schedule_draft: draft });
  });
  res.json(view);
});
