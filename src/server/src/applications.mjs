import { Router } from 'express';
import multer from 'multer';
import { basename } from 'node:path/posix';
import { pool, transaction } from './db.mjs';
import { allow } from './auth.mjs';
import { publicProfile } from './profile.mjs';
import { removePdf, samplePdf, storePdf, uploadPath } from './storage.mjs';
import { applicationErrors, MAX_CV_BYTES } from '../../shared/validation.js';
import { ApiError, validate } from '../../mock/http.mjs';

export const routes = Router();
const exec = allow('executive');
const applicant = allow('applicant');
const denied = () => new ApiError(403,'FORBIDDEN','Không có quyền truy cập hồ sơ.');
const missing = () => new ApiError(404,'NOT_FOUND','Không tìm thấy hồ sơ.');
const parse = multer({storage:multer.memoryStorage(), limits:{files:1,fields:20,parts:22,fileSize:MAX_CV_BYTES+1,fieldSize:32768}}).single('cv');
// A body busboy cannot parse (for example a NUL in the CV file name: "Malformed part header") is a refused
// upload like a MulterError, not a server error (S1). Nothing has been stored at this point.
const upload = (req,res,next) => parse(req,res,error => next(error && !(error instanceof multer.MulterError)
  ? new ApiError(400,'VALIDATION','Không thể tải CV lên.',{cv:'Kiểm tra tệp PDF (tối đa 5 MB) và các trường trong hồ sơ.'}) : error));
// Same identifier rule as schedule.mjs: anything else (a NUL byte, a very long id) is 404 before any SQL (S1).
const ID = /^[A-Za-z0-9_-]{1,80}$/;
routes.param('id',(_req,_res,next,id) => next(ID.test(id) ? undefined : missing()));
const baseQuery = `SELECT a.id,a.campaign_id,a.position_id,a.applicant_id,a.profile,a.status,a.submitted_at,
  a.outcome,a.outcome_published,p.name AS position_name,p.department_name,c.confirmed,
  i.starts_at,i.ends_at,i.room_id,i.interviewer_id,u.name AS interviewer_name,
  (SELECT r->>'name' FROM jsonb_array_elements(c.setup->'rooms') r WHERE r->>'id'=i.room_id) AS room_name`;
function queryFor(role) {
  const privateColumns = role === 'executive' ? ', a.internal_note,i.assessment' : '';
  return baseQuery + privateColumns + ` FROM applications a JOIN positions p ON p.id=a.position_id
    JOIN campaigns c ON c.id=a.campaign_id LEFT JOIN interviews i ON i.application_id=a.id
    LEFT JOIN users u ON u.id=i.interviewer_id`;
}
function view(row, role) {
  const app = {id:row.id,campaignId:row.campaign_id,positionId:row.position_id,positionName:row.position_name,
    departmentName:row.department_name,applicantId:row.applicant_id,...publicProfile(row.profile,row.profile.cvFileName),
    status:row.status,submittedAt:row.submitted_at,interview:null,
    outcome:role === 'executive' || row.outcome_published ? row.outcome : null,outcomePublished:row.outcome_published};
  if (row.confirmed && row.starts_at) app.interview = {startsAt:row.starts_at,endsAt:row.ends_at,roomName:row.room_name,interviewerName:row.interviewer_name};
  if (role === 'executive') Object.assign(app,{internalNote:row.internal_note,assessment:row.assessment});
  return app;
}
export async function one(id, user, client=pool) {
  const {rows:[row]} = await client.query(queryFor(user.role) + ' WHERE a.id=$1', [id]);
  if (!row) throw missing();
  if (user.role === 'applicant' && row.applicant_id !== user.id) throw denied();
  return view(row,user.role);
}
function stats(rows) {
  const result = {total:rows.length,submitted:0,shortlisted:0,rejected:0,pass:0,fail:0,uniqueApplicants:new Set(rows.map(r=>r.applicant_id)).size};
  for (const row of rows) { result[row.status]++; if (row.outcome) result[row.outcome]++; }
  return result;
}
// Only the base name of an upload is kept, for display.
const printable = ch => ch.charCodeAt(0) > 31 && ch !== '\u007f' && ch !== '"';
const displayName = name => [...basename(String(name ?? '').replaceAll('\\','/'))].filter(printable).join('').trim().slice(0,200) || 'cv.pdf';
const normalize = value => value.normalize('NFD').replace(/\p{M}/gu,'').replace(/[đĐ]/g,'d').toLowerCase();
// The list and the CSV export share these checks; only values from the fixed lists reach the filters.
function listQuery(query) {
  const {search='',status='all',positionId='all',sort='newest',page='1',limit='10'} = query;
  const errors = {};
  if (!['all','submitted','shortlisted','rejected'].includes(status)) errors.status='Trạng thái hồ sơ không hợp lệ.';
  if (!['newest','oldest','name'].includes(sort)) errors.sort='Cách sắp xếp không hợp lệ.';
  if (typeof search !== 'string' || search.length>256) errors.search='Nhập từ khóa tìm kiếm tối đa 256 ký tự.';
  if (typeof positionId !== 'string' || positionId.length>80) errors.positionId='Vị trí ứng tuyển không hợp lệ.';
  for (const [key,value,max] of [['page',page,Number.MAX_SAFE_INTEGER],['limit',limit,50]]) {
    if (typeof value!=='string' || !/^\d+$/.test(value) || +value<1 || +value>max) errors[key]='Tham số phân trang không hợp lệ.';
  }
  validate(errors);
  return {search,status,positionId,sort,page:+page,limit:+limit};
}
async function filteredRows({search,status,positionId,sort}) {
  // Keep pages stable when applications share a submission minute or display name.
  const {rows} = await pool.query(queryFor('executive')+' ORDER BY a.id');
  const filtered = rows.filter(r => (status==='all' || status===r.status) && (positionId==='all' || positionId===r.position_id)
    && normalize([r.profile.studentName,r.profile.studentId,r.id,r.position_name,r.profile.major].join(' ')).includes(normalize(search.trim())));
  filtered.sort((a,b) => sort === 'name' ? a.profile.studentName.localeCompare(b.profile.studentName,'vi')
    : (sort === 'oldest' ? 1 : -1) * a.submitted_at.localeCompare(b.submitted_at));
  return {rows,filtered};
}
routes.get('/applications',exec,async (req,res) => {
  const query = listQuery(req.query);
  const {rows,filtered} = await filteredRows(query);
  const totalPages = Math.max(1,Math.ceil(filtered.length/query.limit));
  const current = Math.min(query.page,totalPages);
  res.json({applications:filtered.slice((current-1)*query.limit,current*query.limit).map(r=>view(r,'executive')),
    total:filtered.length,page:current,limit:query.limit,totalPages,stats:stats(rows),confirmed:rows[0]?.confirmed ?? false});
});
const statusText = {submitted:'Chờ duyệt',shortlisted:'Qua vòng CV',rejected:'Đã loại'};
const outcomeText = {pass:'Đạt',fail:'Không đạt'};
// A cell starting with = + - @ is prefixed with ' so a spreadsheet shows it as text instead of running it.
const csvCell = value => '"' + String(value ?? '').replace(/^([=+\-@])/,"'$1").replaceAll('"','""') + '"';
routes.get('/applications/export',exec,async (req,res) => {
  const {filtered} = await filteredRows(listQuery(req.query));
  const lines = [['Mã hồ sơ','Họ và tên','MSSV','Email','Ngành học','Vị trí','Ban','Trạng thái CV','Kết quả','Ngày nộp'],
    ...filtered.map(r => [r.id,r.profile.studentName,r.profile.studentId,r.profile.email,r.profile.major,r.position_name,
      r.department_name,statusText[r.status],r.outcome ? outcomeText[r.outcome] : 'Chưa có',r.submitted_at])];
  res.set({'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="clubflow-applications.csv"'});
  res.send('\uFEFF' + lines.map(line => line.map(csvCell).join(',')).join('\r\n'));
});
routes.get('/applications/mine',applicant,async (req,res) => {
  const {rows} = await pool.query(queryFor('applicant')+' WHERE a.applicant_id=$1 ORDER BY a.submitted_at,a.id',[req.user.id]);
  const {rows:[campaign]} = await pool.query('SELECT confirmed FROM campaigns LIMIT 1');
  res.json({applications:rows.map(r=>view(r,'applicant')),confirmed:campaign?.confirmed ?? false});
});
routes.get('/applications/:id',allow('executive','applicant'),async (req,res) => res.json({application:await one(req.params.id,req.user)}));
routes.get('/applications/:id/cv',allow('executive','applicant','interviewer'),async (req,res,next) => {
  const {rows:[row]} = await pool.query(`SELECT a.applicant_id,a.cv_key,a.profile->>'cvFileName' AS filename,
    c.confirmed,i.interviewer_id FROM applications a JOIN campaigns c ON c.id=a.campaign_id
    LEFT JOIN interviews i ON i.application_id=a.id WHERE a.id=$1`,[req.params.id]);
  if (!row) throw missing();
  if (req.user.role === 'applicant' && row.applicant_id !== req.user.id) throw denied();
  if (req.user.role === 'interviewer' && (!row.confirmed || row.interviewer_id !== req.user.id)) throw denied();
  const encoded = encodeURIComponent(row.filename).replace(/['()*]/g, ch=>'%'+ch.charCodeAt(0).toString(16));
  res.type('application/pdf').set({'Content-Disposition':`inline; filename="${req.params.id}.pdf"; filename*=UTF-8''${encoded}`,
    'X-Content-Type-Options':'nosniff','Cache-Control':'private, no-store'});
  res.sendFile(row.cv_key ? uploadPath(row.cv_key) : samplePdf, {dotfiles:'allow'}, err=>{if(err) next(err);});
});
routes.post('/applications',applicant,upload,async (req,res) => {
  const fields = {...req.body};
  if (typeof fields.slotIds === 'string') {
    if (fields.slotIds.trim().startsWith('[')) {
      try { fields.slotIds = JSON.parse(fields.slotIds); } catch { fields.slotIds=[]; }
    } else fields.slotIds=[fields.slotIds];
  }
  const file = req.file;
  let key;
  try {
    const app = await transaction(async client => {
      const {rows:[c]} = await client.query(`SELECT c.*, clock.minute FROM campaigns c CROSS JOIN demo_clock clock
        WHERE clock.singleton ORDER BY c.id LIMIT 1 FOR UPDATE OF c FOR SHARE OF clock`);
      if (!c?.published || c.minute<c.published.opensAt || c.minute>c.published.closesAt || c.confirmed) throw new ApiError(409,'CAMPAIGN_CLOSED','Đợt tuyển đã đóng.');
      const positions = (await client.query('SELECT id FROM positions WHERE campaign_id=$1 AND active',[c.id])).rows;
      // The shared rules check name and type for the browser. The server decides on the first bytes instead (S5).
      const errors = applicationErrors(fields,{positions,slots:c.setup.slots,
        file:file && {name:'cv.pdf',type:'application/pdf',size:file.size}});
      if (!errors.cv && !file.buffer.subarray(0,5).equals(Buffer.from('%PDF-'))) errors.cv='Hãy chọn tệp CV có nội dung PDF hợp lệ.';
      validate(errors);
      const position = fields.positionId.trim();
      const {rows:[duplicate]} = await client.query('SELECT id FROM applications WHERE campaign_id=$1 AND applicant_id=$2 AND position_id=$3',[c.id,req.user.id,position]);
      if (duplicate) throw new ApiError(409,'DUPLICATE','Hồ sơ đã tồn tại.',{positionId:'Hồ sơ '+duplicate.id});
      const {rows:[counter]} = await client.query('UPDATE campaigns SET last_application_no=last_application_no+1 WHERE id=$1 RETURNING last_application_no',[c.id]);
      const id = 'A' + String(counter.last_application_no).padStart(2,'0');
      key = await storePdf(file.buffer);
      await client.query(`INSERT INTO applications (id,campaign_id,position_id,applicant_id,profile,status,submitted_at,cv_key)
        VALUES ($1,$2,$3,$4,$5,'submitted',$6,$7)`,[id,c.id,position,req.user.id,publicProfile(fields,displayName(file.originalname)),c.minute,key]);
      return one(id,req.user,client);
    });
    res.status(201).json({application:app});
  } catch (error) { if (key) await removePdf(key); throw error; }
});
routes.patch('/applications/:id/screening',exec,async (req,res) => {
  const {status,internalNote} = req.body ?? {};
  const errors = {};
  if (status!==undefined && !['submitted','shortlisted','rejected'].includes(status)) errors.status='Trạng thái hồ sơ không hợp lệ.';
  if (internalNote!==undefined && (typeof internalNote!=='string' || internalNote.length>2000 || internalNote.includes('\u0000'))) errors.internalNote='Ghi chú không hợp lệ hoặc vượt quá 2.000 ký tự.';
  validate(errors);
  const app = await transaction(async client => {
    const {rows:[campaign]} = await client.query('SELECT c.confirmed FROM campaigns c JOIN applications a ON a.campaign_id=c.id WHERE a.id=$1 FOR UPDATE OF c',[req.params.id]);
    if (!campaign) throw missing();
    if (campaign.confirmed) throw new ApiError(409,'LOCKED','Lịch đã xác nhận.');
    await client.query('UPDATE applications SET status=COALESCE($2,status),internal_note=COALESCE($3,internal_note) WHERE id=$1',[req.params.id,status,internalNote]);
    return one(req.params.id,req.user,client);
  });
  res.json({application:app});
});
