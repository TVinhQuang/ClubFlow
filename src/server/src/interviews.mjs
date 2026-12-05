import { Router } from 'express';
import { pool } from './db.mjs';
import { allow } from './auth.mjs';
import { ApiError } from '../../mock/http.mjs';
export const interviews = Router();
interviews.use(allow('interviewer'));
const select = `SELECT i.application_id AS "applicationId",a.profile->>'studentName' AS "studentName",
  p.id AS "positionId",p.name AS "positionName",p.department_name AS "departmentName",
  i.starts_at AS "startsAt",i.ends_at AS "endsAt",i.room_id AS "roomId",
  (SELECT r->>'name' FROM jsonb_array_elements(c.setup->'rooms') r WHERE r->>'id'=i.room_id) AS "roomName",
  a.profile->>'cvFileName' AS "cvFileName",i.assessment`;
const from = ` FROM interviews i JOIN applications a ON a.id=i.application_id JOIN positions p ON p.id=a.position_id
  JOIN campaigns c ON c.id=a.campaign_id WHERE c.confirmed AND i.interviewer_id=$1`;
interviews.get('/',async (req,res) => {
  const {rows} = await pool.query(select+from+' ORDER BY i.starts_at,i.application_id',[req.user.id]);
  const {rows:[c]} = await pool.query('SELECT confirmed FROM campaigns LIMIT 1');
  res.json({interviews:rows,confirmed:c?.confirmed ?? false});
});
interviews.get('/:id',async (req,res) => {
  const {rows:[row]} = await pool.query(select+`,a.profile->>'year' AS year,a.profile->>'major' AS major,
    a.profile->>'motivation' AS motivation,
    (i.assessment IS NULL AND i.ends_at <= (SELECT minute FROM demo_clock WHERE singleton)) AS "canAssess"`+from+' AND i.application_id=$2',[req.user.id,req.params.id]);
  if (!row) throw new ApiError(404,'NOT_FOUND','Không tìm thấy buổi phỏng vấn.');
  res.json({interview:row});
});
