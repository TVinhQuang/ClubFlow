// C11 (owner: Lê Tấn Thành): Pass/Fail outcomes, their publication (R8) and in-app notifications.
import { Router } from 'express';
import { pool, transaction } from './db.mjs';
import { allow } from './auth.mjs';
import { one } from './applications.mjs';
import { ApiError, validate } from '../../mock/http.mjs';

export const outcomes = Router();
const exec = allow('executive');
const signedIn = allow('executive', 'applicant', 'interviewer');
const ID = /^[A-Za-z0-9_-]{1,80}$/;
// A path id outside the identifier rule (a NUL byte, a very long id) is 404 before any SQL (S1).
outcomes.param('id', (req, _res, next, id) => {
  if (ID.test(id)) return next();
  const notification = req.path.startsWith('/notifications/');
  next(new ApiError(404, 'NOT_FOUND', notification ? 'Không tìm thấy thông báo.' : 'Không tìm thấy hồ sơ.'));
});
const jsonObject = body => {
  if (!body || typeof body !== 'object' || Array.isArray(body))
    throw new ApiError(400, 'BAD_JSON', 'Dữ liệu JSON không hợp lệ.');
  return body;
};

outcomes.patch('/applications/:id/outcome', exec, async (req, res) => {
  const application = await transaction(async client => {
    const {
      rows: [app]
    } = await client.query(
      `SELECT a.id, a.status, a.outcome_published, i.assessment IS NOT NULL AS assessed
      FROM applications a LEFT JOIN interviews i ON i.application_id = a.id WHERE a.id = $1 FOR UPDATE OF a`,
      [req.params.id]
    );
    if (!app) throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy hồ sơ.');
    const { outcome } = jsonObject(req.body);
    if (!['pass', 'fail'].includes(outcome)) validate({ outcome: 'Kết quả phải là pass hoặc fail.' });
    if (app.status !== 'shortlisted') validate({ outcome: 'Chỉ ghi kết quả phỏng vấn cho hồ sơ đã qua vòng CV.' });
    if (app.outcome_published) throw new ApiError(409, 'OUTCOME_PUBLISHED', 'Kết quả đã công bố và chỉ còn xem.');
    if (!app.assessed)
      throw new ApiError(409, 'ASSESSMENT_REQUIRED', 'Chờ người phỏng vấn gửi đánh giá trước khi ghi kết quả.');
    await client.query('UPDATE applications SET outcome = $2 WHERE id = $1', [app.id, outcome]);
    return one(app.id, req.user, client);
  });
  res.json({ application });
});

// Publishes saved, assessed, unpublished outcomes and creates one notification each. Repeating it changes nothing.
outcomes.post('/applications/outcomes/publish', exec, async (req, res) => {
  const { applicationIds } = jsonObject(req.body);
  if (
    applicationIds !== undefined &&
    (!Array.isArray(applicationIds) ||
      applicationIds.length > 500 ||
      !applicationIds.every(id => typeof id === 'string' && ID.test(id)))
  ) {
    validate({ applicationIds: 'Danh sách mã hồ sơ không hợp lệ.' });
  }
  const result = await transaction(async client => {
    await client.query('SELECT id FROM campaigns ORDER BY id LIMIT 1 FOR UPDATE');
    const {
      rows: [clock]
    } = await client.query('SELECT minute FROM demo_clock WHERE singleton');
    const { rows } = await client.query(
      `SELECT a.id, a.applicant_id, a.outcome, p.name AS position_name, p.department_name
      FROM applications a JOIN positions p ON p.id = a.position_id JOIN interviews i ON i.application_id = a.id
      WHERE a.outcome IS NOT NULL AND NOT a.outcome_published AND i.assessment IS NOT NULL
        AND ($1::text[] IS NULL OR a.id = ANY($1::text[]))
      ORDER BY a.id FOR UPDATE OF a`,
      [applicationIds ?? null]
    );
    const {
      rows: [last]
    } = await client.query('SELECT COALESCE(MAX(seq), 0)::int AS seq FROM notifications');
    let seq = last.seq;
    for (const app of rows) {
      await client.query('UPDATE applications SET outcome_published = true WHERE id = $1', [app.id]);
      seq += 1;
      const label = app.outcome === 'pass' ? 'Trúng tuyển' : 'Chưa phù hợp ở đợt này';
      await client.query(
        `INSERT INTO notifications (seq, id, user_id, application_id, title, message, outcome, created_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          seq,
          'notif-' + seq,
          app.applicant_id,
          app.id,
          'Kết quả ứng tuyển ' + app.position_name,
          `Hồ sơ ${app.id} (${app.position_name} · ${app.department_name}) đã có kết quả: ${label}.`,
          app.outcome,
          clock.minute
        ]
      );
    }
    const published = [];
    for (const app of rows) published.push(await one(app.id, req.user, client));
    return { publishedCount: rows.length, applications: published };
  });
  res.json(result);
});

const selectNotification = `SELECT id, user_id AS "userId", application_id AS "applicationId", title, message, outcome, read,
  created_at AS "createdAt" FROM notifications`;
outcomes.get('/notifications', signedIn, async (req, res) => {
  const { rows } = await pool.query(selectNotification + ' WHERE user_id = $1 ORDER BY seq DESC', [req.user.id]);
  res.json({ notifications: rows, unreadCount: rows.filter(n => !n.read).length });
});
outcomes.patch('/notifications/:id/read', signedIn, async (req, res) => {
  const {
    rows: [notification]
  } = await pool.query(selectNotification + ' WHERE id = $1', [req.params.id]);
  if (!notification) throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy thông báo.');
  if (notification.userId !== req.user.id)
    throw new ApiError(403, 'FORBIDDEN', 'Bạn không có quyền cập nhật thông báo này.');
  await pool.query('UPDATE notifications SET read = true WHERE id = $1 AND user_id = $2', [
    notification.id,
    req.user.id
  ]);
  res.json({ notification: { ...notification, read: true } });
});
