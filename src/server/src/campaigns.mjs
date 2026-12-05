import { Router } from 'express';
import { pool, transaction } from './db.mjs';
import { allow } from './auth.mjs';
import { ApiError, validate } from '../../mock/http.mjs';
import { campaignErrors } from '../../shared/validation.js';

export const campaigns = Router();
const executive = allow('executive');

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
      settings.assignments = settings.assignments.map(row => ({
        ...row, positionIds: row.positionIds.filter(id => positions.has(id))
      })).filter(row => row.positionIds.length);
      if (publish) await publishPositions(client, record.id, body.departments);
      await client.query(
        'UPDATE campaigns SET draft = $2, published = CASE WHEN $3 THEN $2 ELSE published END, setup = $4 WHERE id = $1',
        [record.id, body, publish, record.setup]
      );
      record.draft = body;
      return draftView(record);
    });
    res.json(view);
  };
}

campaigns.put('/:id/draft', executive, saveCampaign(false));
campaigns.post('/:id/publish', executive, saveCampaign(true));
