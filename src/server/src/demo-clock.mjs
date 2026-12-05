import { Router } from 'express';
import { validDate } from '../../shared/validation.js';
import { ApiError, validate } from '../../mock/http.mjs';
import { allow } from './auth.mjs';
import { pool } from './db.mjs';

export const demoClock = Router();

demoClock.patch('/clock', allow('executive'), async (req, res) => {
  const body = req.body;
  if (Array.isArray(body)) throw new ApiError(400, 'BAD_JSON', 'Cần một đối tượng JSON hợp lệ.');
  const now = body?.now;
  if (!validDate(now)) validate({ now: 'Nhập ngày và giờ mô phỏng hợp lệ.' });
  if (Object.keys(body).some(field => field !== 'now') || Object.keys(req.query).length) {
    validate({ now: 'Chỉ gửi trường now trong nội dung JSON.' });
  }
  const result = await pool.query(
    'UPDATE demo_clock SET minute = $1 WHERE singleton AND minute <= $1 RETURNING minute AS now', [now]
  );
  if (!result.rowCount) validate({ now: 'Giờ mô phỏng chỉ có thể tiến về phía trước.' });
  res.json(result.rows[0]);
});
