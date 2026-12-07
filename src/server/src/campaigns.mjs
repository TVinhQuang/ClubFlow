import { Router } from 'express';
import { isDeepStrictEqual } from 'node:util';
import { pool, transaction } from './db.mjs';
import { allow } from './auth.mjs';
import { ApiError, validate } from '../../mock/http.mjs';
import { campaignErrors, setupErrors } from '../../shared/validation.js';

export const campaigns = Router();
const executive = allow('executive');
// Same identifier rule as schedule.mjs: anything else (a NUL byte, a very long id) is an unknown campaign,
// 404 before any SQL (S1). "current" matches the rule.
const ID = /^[A-Za-z0-9_-]{1,80}$/;
campaigns.param('id', (_req, _res, next, id) => {
  next(ID.test(id) ? undefined : new ApiError(404, 'NOT_FOUND', 'Không tìm thấy đợt tuyển.'));
});

async function loadCampaign(client, id, writing = false) {
  const query = "SELECT id, draft, published, setup, confirmed FROM campaigns WHERE $1 = 'current' OR id = $1 ORDER BY id LIMIT 1";
  const {rows: [campaign]} = await client.query(writing ? query + ' FOR UPDATE' : query, [id]);
  if (!campaign) throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy đợt tuyển.');
  if (writing && campaign.confirmed) throw new ApiError(409, 'LOCKED', 'Lịch đã xác nhận. Đợt tuyển hiện chỉ đọc.');
  return campaign;
}

function draftView(campaign) {
  return {
    campaign: campaign.draft, confirmed: campaign.confirmed,
    interviewStartsAt: campaign.setup.slots.map(slot => slot.startsAt).sort()[0] ?? null
  };
}

campaigns.get('/current', async (_req, res) => {
  const {rows: [record]} = await pool.query('SELECT published, setup, confirmed FROM campaigns ORDER BY id LIMIT 1');
  res.json({campaign: record?.published ?? null, slots: record?.setup.slots ?? [], confirmed: record?.confirmed ?? false});
});

campaigns.get('/:id/draft', executive, async (req, res) => {
  res.json(draftView(await loadCampaign(pool, req.params.id)));
});

function setupView(record) {
  return { ...record.setup, departments: record.draft.departments, confirmed: record.confirmed };
}

// Both callers hold the campaign row lock for validation and persistence.
async function saveSettings(client, record, settings) {
  if (isDeepStrictEqual(record.setup.settings, settings)) return;
  const setup = { ...record.setup, settings };
  await client.query(
    `UPDATE campaigns SET setup = $2,
     schedule_draft = jsonb_set(schedule_draft, '{needsRegeneration}', 'true'::jsonb)
     WHERE id = $1`, [record.id, setup]
  );
  record.setup = setup;
}

campaigns.get('/:id/interview-setup', executive, async (req, res) => {
  res.json(setupView(await loadCampaign(pool, req.params.id)));
});

campaigns.put('/:id/interview-setup', executive, async (req, res) => {
  const view = await transaction(async client => {
    const record = await loadCampaign(client, req.params.id, true);
    const body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new ApiError(400, 'BAD_JSON', 'Cần một đối tượng JSON hợp lệ.');
    validate(setupErrors(body, setupView(record)));
    const { duration, roomIds, assignments } = body;
    await saveSettings(client, record, {
      duration, roomIds, assignments: assignments.map(({ interviewerId, positionIds, slotIds }) => ({ interviewerId, positionIds, slotIds }))
    });
    return setupView(record);
  });
  res.json(view);
});

async function publishPositions(client, id, departments) {
  // Keep historical position rows available to applications that already reference them.
  await client.query('UPDATE positions SET active = false WHERE campaign_id = $1 AND active', [id]);
  for (const department of departments) {
    for (const position of department.positions) {
      const result = await client.query(
        `INSERT INTO positions (id, campaign_id, name, department_name) VALUES ($1, $2, $3, $4)
         ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, department_name = EXCLUDED.department_name, active = true
         WHERE positions.campaign_id = EXCLUDED.campaign_id`,
        [position.id, id, position.name, department.name]
      );
      if (!result.rowCount) throw new ApiError(400, 'VALIDATION', 'Mã vị trí đã được sử dụng.', { departments: 'Chọn mã vị trí khác.' });
    }
  }
}

function saveCampaign(publish) {
  return async (req, res) => {
    const body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new ApiError(400, 'BAD_JSON', 'Cần một đối tượng JSON hợp lệ.');
    const view = await transaction(async client => {
      const record = await loadCampaign(client, req.params.id, true);
      validate(campaignErrors(body, publish, record.id, draftView(record).interviewStartsAt));
      const positions = new Set(body.departments.flatMap(department => department.positions.map(position => position.id)));
      const settings = record.setup.settings;
      const assignments = settings.assignments.map(row => ({
        ...row, positionIds: row.positionIds.filter(id => positions.has(id))
      })).filter(row => row.positionIds.length);
      await saveSettings(client, record, { ...settings, assignments });
      if (publish) await publishPositions(client, record.id, body.departments);
      await client.query(
        'UPDATE campaigns SET draft = $2, published = CASE WHEN $3 THEN $2 ELSE published END WHERE id = $1',
        [record.id, body, publish]
      );
      record.draft = body;
      return draftView(record);
    });
    res.json(view);
  };
}

campaigns.put('/:id/draft', executive, saveCampaign(false));
campaigns.post('/:id/publish', executive, saveCampaign(true));
