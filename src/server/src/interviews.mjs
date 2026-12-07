import { Router } from 'express';
import { pool, transaction } from './db.mjs';
import { allow } from './auth.mjs';
import { ApiError, validate } from '../../mock/http.mjs';
import { assessmentErrors } from '../../shared/schedule.js';
export const interviews = Router();
interviews.use(allow('interviewer'));
// Same identifier rule as outcomes.mjs: anything else (a NUL byte, a very long id) is 404 before any SQL.
const ID = /^[A-Za-z0-9_-]{1,80}$/;
interviews.param('id', (_req, _res, next, id) => {
  next(ID.test(id) ? undefined : new ApiError(404, 'NOT_FOUND', 'Không tìm thấy buổi phỏng vấn.'));
});
const select = `SELECT i.application_id AS "applicationId",a.profile->>'studentName' AS "studentName",
  p.id AS "positionId",p.name AS "positionName",p.department_name AS "departmentName",
  i.starts_at AS "startsAt",i.ends_at AS "endsAt",i.room_id AS "roomId",
  (SELECT r->>'name' FROM jsonb_array_elements(c.setup->'rooms') r WHERE r->>'id'=i.room_id) AS "roomName",
  a.profile->>'cvFileName' AS "cvFileName",i.assessment`;
const from = ` FROM interviews i JOIN applications a ON a.id=i.application_id JOIN positions p ON p.id=a.position_id
  JOIN campaigns c ON c.id=a.campaign_id WHERE c.confirmed AND i.interviewer_id=$1`;
const detailQuery = select+`,a.profile->>'year' AS year,a.profile->>'major' AS major,
    a.profile->>'motivation' AS motivation,
    (i.assessment IS NULL AND i.ends_at <= (SELECT minute FROM demo_clock WHERE singleton)) AS "canAssess"`+from+' AND i.application_id=$2';
async function detail(client, userId, applicationId) {
  const {rows:[row]} = await client.query(detailQuery,[userId,applicationId]);
  return row;
}
interviews.get('/',async (req,res) => {
  const {rows} = await pool.query(select+from+' ORDER BY i.starts_at,i.application_id',[req.user.id]);
  const {rows:[c]} = await pool.query('SELECT confirmed FROM campaigns ORDER BY id LIMIT 1');
  res.json({interviews:rows,confirmed:c?.confirmed ?? false});
});
// 404: unknown application, schedule not confirmed, or no confirmed interview.
// 403: a confirmed interview assigned to another interviewer (07-interviews.md). Only the
// interviewer ID is read for that decision; no data of the other interview is returned.
interviews.get('/:id',async (req,res) => {
  const row = await detail(pool,req.user.id,req.params.id);
  if (row) return res.json({interview:row});
  const {rows:[other]} = await pool.query(`SELECT i.interviewer_id FROM interviews i
    JOIN applications a ON a.id=i.application_id JOIN campaigns c ON c.id=a.campaign_id
    WHERE c.confirmed AND i.application_id=$1`,[req.params.id]);
  if (other && other.interviewer_id !== req.user.id) throw new ApiError(403,'FORBIDDEN','Buổi phỏng vấn này được giao cho người khác.');
  throw new ApiError(404,'NOT_FOUND','Không tìm thấy buổi phỏng vấn.');
});

// C10 assessment (07-interviews.md). Owner: Nguyễn Thái Cường. Checks in the contract's order:
// NOT_FOUND → NOT_CONFIRMED → FORBIDDEN → ALREADY_ASSESSED → INTERVIEW_IN_PROGRESS → VALIDATION / BAD_JSON.
// The interviews row is locked so that two concurrent submissions cannot both succeed.
// Before confirmation only the interviewer of the application's saved draft row may learn that the
// schedule is not confirmed; anyone else gets the same 404 as for a missing interview (07-interviews.md, S4).
async function lockInterview(client, applicationId, userId) {
  const {rows:[application]} = await client.query(
    `SELECT a.id, c.confirmed,
       (SELECT r->>'interviewerId' FROM jsonb_array_elements(COALESCE(c.schedule_draft->'rows','[]'::jsonb)) r
        WHERE r->>'applicationId'=a.id LIMIT 1) AS draft_interviewer
     FROM applications a JOIN campaigns c ON c.id=a.campaign_id WHERE a.id=$1`,[applicationId]);
  if (!application) throw new ApiError(404,'NOT_FOUND','Không tìm thấy hồ sơ ứng tuyển.');
  const {rows:[interview]} = await client.query(
    'SELECT interviewer_id, ends_at, assessment FROM interviews WHERE application_id=$1 FOR UPDATE',[applicationId]);
  const noInterview = new ApiError(404,'NOT_FOUND','Hồ sơ này chưa có buổi phỏng vấn đã xác nhận.');
  if (application.confirmed && !interview) throw noInterview;
  if (!application.confirmed && application.draft_interviewer !== userId) throw noInterview;
  if (!application.confirmed) throw new ApiError(409,'NOT_CONFIRMED','Lịch phỏng vấn chưa được xác nhận.');
  return interview;
}
async function demoMinute(client) {
  const {rows:[clock]} = await client.query('SELECT minute FROM demo_clock WHERE singleton');
  return clock.minute;
}
interviews.post('/:id/assessment',async (req,res) => {
  const interview = await transaction(async client => {
    const row = await lockInterview(client,req.params.id,req.user.id);
    if (row.interviewer_id !== req.user.id) throw new ApiError(403,'FORBIDDEN','Buổi phỏng vấn này được giao cho người khác.');
    if (row.assessment) throw new ApiError(409,'ALREADY_ASSESSED','Buổi phỏng vấn này đã có đánh giá.');
    const minute = await demoMinute(client);
    if (minute < row.ends_at) throw new ApiError(409,'INTERVIEW_IN_PROGRESS','Chỉ có thể gửi đánh giá sau khi buổi phỏng vấn kết thúc.');
    const body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new ApiError(400,'BAD_JSON','Cần một đối tượng JSON hợp lệ.');
    validate(assessmentErrors(body));
    const {rows:[user]} = await client.query('SELECT name FROM users WHERE id=$1',[req.user.id]);
    const assessment = {interviewerId:req.user.id, interviewerName:user.name, rating:body.rating,
      recommendation:body.recommendation, summary:body.summary.trim(), submittedAt:minute};
    await client.query('UPDATE interviews SET assessment=$2 WHERE application_id=$1',[req.params.id,assessment]);
    return detail(client,req.user.id,req.params.id);
  });
  res.status(201).json({interview});
});
