import { readFile } from 'node:fs/promises';
import { ApiError, validate } from '../http.mjs';
import { applicationErrors } from '../../shared/validation.js';

const VIETNAM_OFFSET_MS = 7 * 60 * 60 * 1000;
const nowLocal = () => new Date(Date.now() + VIETNAM_OFFSET_MS).toISOString().slice(0, 16);

const SAMPLE_PDF = await readFile(new URL('../data/sample-cv.pdf', import.meta.url));

function findPosition(campaign, positionId) {
  if (!campaign) return null;
  for (const dept of campaign.departments || []) {
    const pos = (dept.positions || []).find(p => p.id === positionId);
    if (pos) return { department: dept, position: pos };
  }
  return null;
}

function normalizeText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase();
}

function matchingApplications(applications, filters) {
  const search = normalizeText(filters.get('search') || '').trim();
  const status = filters.get('status') || 'all';
  const positionId = filters.get('positionId') || 'all';
  const sort = filters.get('sort') || 'newest';
  return applications.filter(app => {
    if (status !== 'all' && app.status !== status) return false;
    if (positionId !== 'all' && app.positionId !== positionId) return false;
    const text = normalizeText(`${app.studentName} ${app.studentId} ${app.id} ${app.positionName} ${app.major}`);
    return text.includes(search);
  }).sort((a, b) => {
    if (sort === 'oldest') return a.submittedAt.localeCompare(b.submittedAt);
    if (sort === 'name') return a.studentName.localeCompare(b.studentName, 'vi');
    return b.submittedAt.localeCompare(a.submittedAt);
  });
}

function interviewFor(app, state) {
  if (!state.campaign?.confirmed) return null;
  if (app.interview) return app.interview;
  const rows = Array.isArray(state.schedule?.rows)
    ? state.schedule.rows
    : Array.isArray(state.schedule)
      ? state.schedule
      : [];
  const slot = rows.find(r => r.applicationId === app.id && r.startsAt);
  if (!slot) return null;
  const room = state.setup?.rooms?.find(r => r.id === slot.roomId);
  const interviewer = state.setup?.interviewers?.find(i => i.id === slot.interviewerId);
  return {
    startsAt: slot.startsAt,
    endsAt: slot.endsAt,
    roomName: slot.roomName || room?.name || slot.roomId || '',
    interviewerName: slot.interviewerName || interviewer?.name || ''
  };
}

function toApplicantView(app, state) {
  const { internalNote, assessment, ...rest } = app;
  return {
    ...rest,
    interview: interviewFor(app, state),
    outcome: app.outcomePublished ? app.outcome : null
  };
}

function toExecutiveView(app, state) {
  return {
    ...app,
    interview: interviewFor(app, state)
  };
}

function computeStats(list) {
  return {
    total: list.length,
    submitted: list.filter(a => a.status === 'submitted').length,
    shortlisted: list.filter(a => a.status === 'shortlisted').length,
    rejected: list.filter(a => a.status === 'rejected').length,
    pass: list.filter(a => a.outcome === 'pass').length,
    fail: list.filter(a => a.outcome === 'fail').length,
    uniqueApplicants: new Set(list.map(a => a.applicantId)).size
  };
}

async function parseSubmission(request, json) {
  const contentType = request.headers['content-type'] || '';
  if (contentType.includes('multipart/form-data')) {
    const chunks = [];
    let total = 0;
    for await (const chunk of request) {
      total += chunk.length;
      if (total > 8 * 1024 * 1024) throw new ApiError(400, 'VALIDATION', 'Tệp tải lên vượt quá giới hạn cho phép.', { cv: 'Dung lượng CV tối đa 5 MB.' });
      chunks.push(chunk);
    }
    const form = await new Response(Buffer.concat(chunks), { headers: { 'content-type': contentType } }).formData();
    const rawSlots = form.getAll('slotIds');
    let slotIds = [];
    if (rawSlots.length === 1 && typeof rawSlots[0] === 'string' && rawSlots[0].trim().startsWith('[')) {
      try { slotIds = JSON.parse(rawSlots[0]); } catch { slotIds = []; }
    } else {
      slotIds = rawSlots.filter(v => typeof v === 'string' && v.trim());
    }
    const cvEntry = form.get('cv');
    const file = cvEntry && typeof cvEntry === 'object' && typeof cvEntry.arrayBuffer === 'function'
      ? { name: cvEntry.name || '', type: cvEntry.type || '', size: cvEntry.size || 0 }
      : null;
    return {
      fields: {
        positionId: String(form.get('positionId') ?? ''),
        studentName: String(form.get('studentName') ?? ''),
        studentId: String(form.get('studentId') ?? ''),
        email: String(form.get('email') ?? ''),
        year: String(form.get('year') ?? ''),
        major: String(form.get('major') ?? ''),
        motivation: String(form.get('motivation') ?? ''),
        slotIds
      },
      file
    };
  }
  const body = await json();
  return {
    fields: body,
    file: body.cvFileName ? { name: String(body.cvFileName), type: 'application/pdf', size: Number(body.cvSize || 1024) } : null
  };
}

function nextApplicationId(list) {
  const max = list.reduce((acc, item) => {
    const match = /^A(\d+)$/.exec(item.id);
    return match ? Math.max(acc, Number(match[1])) : acc;
  }, 0);
  return 'A' + String(max + 1).padStart(2, '0');
}

export default [
  {
    method: 'GET',
    path: '/api/applications/mine',
    roles: ['applicant'],
    handle({ user, state }) {
      const applications = state.applications
        .filter(a => a.applicantId === user.id)
        .map(a => toApplicantView(a, state));
      return { applications, confirmed: Boolean(state.campaign?.confirmed) };
    }
  },
  {
    method: 'POST',
    path: '/api/applications',
    roles: ['applicant'],
    status: 201,
    async handle({ request, user, state, json }) {
      const { fields, file } = await parseSubmission(request, json);
      const published = state.campaign?.published;
      const now = nowLocal();
      if (!published || now < published.opensAt || now > published.closesAt) {
        throw new ApiError(409, 'CAMPAIGN_CLOSED', 'Đợt tuyển hiện chưa mở hoặc đã hết hạn nhận hồ sơ.');
      }
      const positions = (published.departments || []).flatMap(d => d.positions || []);
      const slots = state.setup?.slots || [];
      validate(applicationErrors(fields, { positions, slots, file }));

      const existing = state.applications.find(
        a => a.applicantId === user.id && a.positionId === fields.positionId.trim()
      );
      if (existing) {
        throw new ApiError(409, 'DUPLICATE', 'Bạn đã nộp hồ sơ cho vị trí này rồi.', {
          positionId: `Bạn đã có hồ sơ ${existing.id} cho vị trí này.`
        });
      }

      const found = findPosition(published, fields.positionId.trim());
      const record = {
        id: nextApplicationId(state.applications),
        campaignId: published.id,
        positionId: found.position.id,
        positionName: found.position.name,
        departmentName: found.department.name,
        applicantId: user.id,
        studentName: fields.studentName.trim(),
        studentId: fields.studentId.trim(),
        email: fields.email.trim(),
        year: fields.year.trim(),
        major: fields.major.trim(),
        motivation: fields.motivation.trim(),
        cvFileName: file.name,
        slotIds: [...fields.slotIds],
        status: 'submitted',
        internalNote: '',
        submittedAt: now,
        interview: null,
        assessment: null,
        outcome: null,
        outcomePublished: false
      };
      state.applications.push(record);
      return { application: toApplicantView(record, state) };
    }
  },
  {
    method: 'GET',
    path: '/api/applications',
    roles: ['executive'],
    handle({ url, state, empty }) {
      const records = empty ? [] : state.applications;
      const page = Math.max(1, Number.parseInt(url.searchParams.get('page') || '1', 10) || 1);
      const limit = Math.min(50, Math.max(1, Number.parseInt(url.searchParams.get('limit') || '10', 10) || 10));
      const filtered = matchingApplications(records, url.searchParams);

      const total = filtered.length;
      const totalPages = Math.max(1, Math.ceil(total / limit));
      const safePage = Math.min(page, totalPages);
      const start = (safePage - 1) * limit;
      const applications = filtered.slice(start, start + limit).map(a => toExecutiveView(a, state));

      return {
        applications,
        total,
        page: safePage,
        limit,
        totalPages,
        stats: computeStats(records),
        confirmed: Boolean(state.campaign?.confirmed)
      };
    }
  },
  {
    method: 'GET',
    path: '/api/applications/export',
    roles: ['executive'],
    handle({ url, state, empty }) {
      const rows = matchingApplications(empty ? [] : state.applications, url.searchParams);
      const header = ['Mã hồ sơ', 'Họ và tên', 'MSSV', 'Email', 'Ngành học', 'Vị trí', 'Ban', 'Trạng thái CV', 'Kết quả', 'Ngày nộp'];
      const statusText = { submitted: 'Chờ duyệt', shortlisted: 'Qua vòng CV', rejected: 'Đã loại' };
      const outcomeText = { pass: 'Đạt', fail: 'Không đạt' };
      const csvLines = [
        header,
        ...rows.map(a => [
          a.id,
          a.studentName,
          a.studentId,
          a.email,
          a.major,
          a.positionName,
          a.departmentName,
          statusText[a.status] || a.status,
          a.outcome ? (outcomeText[a.outcome] || a.outcome) : 'Chưa có',
          a.submittedAt
        ])
      ].map(line => line.map(cell => `"${String(cell ?? '').replaceAll('"', '""')}"`).join(','));

      return new Response('\uFEFF' + csvLines.join('\r\n'), {
        status: 200,
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': 'attachment; filename="clubflow-applications.csv"'
        }
      });
    }
  },
  {
    method: 'GET',
    path: '/api/applications/:id',
    roles: ['executive', 'applicant'],
    handle({ params, user, state }) {
      const app = state.applications.find(a => a.id === params.id);
      if (!app) throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy hồ sơ ứng tuyển.');
      if (user.role === 'applicant' && app.applicantId !== user.id) {
        throw new ApiError(403, 'FORBIDDEN', 'Bạn chỉ có thể xem hồ sơ của chính mình.');
      }
      return {
        application: user.role === 'executive' ? toExecutiveView(app, state) : toApplicantView(app, state)
      };
    }
  },
  {
    method: 'GET',
    path: '/api/applications/:id/cv',
    roles: ['executive', 'applicant', 'interviewer'],
    handle({ params, user, state }) {
      const app = state.applications.find(a => a.id === params.id);
      if (!app) throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy hồ sơ ứng tuyển.');
      if (user.role === 'applicant' && app.applicantId !== user.id) {
        throw new ApiError(403, 'FORBIDDEN', 'Bạn không có quyền truy cập CV này.');
      }
      if (user.role === 'interviewer') {
        const assigned = state.campaign.confirmed && state.schedule.rows.some(row =>
          row.applicationId === app.id && row.interviewerId === user.id
        );
        if (!assigned) {
          throw new ApiError(403, 'FORBIDDEN', 'Bạn chỉ xem được CV của buổi phỏng vấn đã xác nhận và được giao.');
        }
      }
      const filename = app.cvFileName || app.id + '.pdf';
      const encoded = encodeURIComponent(filename).replace(/['()*]/g, character =>
        '%' + character.charCodeAt(0).toString(16).toUpperCase()
      );
      return new Response(SAMPLE_PDF, {
        status: 200,
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `inline; filename="${app.id}.pdf"; filename*=UTF-8''${encoded}`
        }
      });
    }
  },
  {
    method: 'PATCH',
    path: '/api/applications/:id/screening',
    roles: ['executive'],
    async handle({ params, state, json }) {
      const app = state.applications.find(a => a.id === params.id);
      if (!app) throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy hồ sơ ứng tuyển.');
      const body = await json();
      if (state.campaign.confirmed) {
        throw new ApiError(409, 'LOCKED', 'Lịch phỏng vấn đã xác nhận, hồ sơ vòng CV chỉ còn xem.');
      }
      const errors = {};
      if (body.status !== undefined && !['submitted', 'shortlisted', 'rejected'].includes(body.status)) {
        errors.status = 'Trạng thái xét duyệt không hợp lệ.';
      }
      if (body.internalNote !== undefined && (typeof body.internalNote !== 'string' || body.internalNote.length > 2000)) {
        errors.internalNote = 'Ghi chú nội bộ tối đa 2000 ký tự.';
      }
      validate(errors);

      if (body.status !== undefined) app.status = body.status;
      if (body.internalNote !== undefined) app.internalNote = body.internalNote;
      return { application: toExecutiveView(app, state) };
    }
  },
  {
    method: 'PATCH',
    path: '/api/applications/:id/outcome',
    roles: ['executive'],
    async handle({ params, state, json }) {
      const app = state.applications.find(a => a.id === params.id);
      if (!app) throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy hồ sơ ứng tuyển.');
      const body = await json();
      const errors = {};
      if (!['pass', 'fail'].includes(body.outcome)) {
        errors.outcome = 'Kết quả phải là pass hoặc fail.';
      } else if (app.status !== 'shortlisted') {
        errors.outcome = 'Chỉ ghi kết quả phỏng vấn cho hồ sơ đã qua vòng CV.';
      }
      validate(errors);
      if (app.outcomePublished) {
        throw new ApiError(409, 'OUTCOME_PUBLISHED', 'Kết quả đã công bố và chỉ còn xem.');
      }
      if (!app.assessment) {
        throw new ApiError(409, 'ASSESSMENT_REQUIRED', 'Chờ người phỏng vấn gửi đánh giá trước khi ghi kết quả.');
      }
      app.outcome = body.outcome;
      return { application: toExecutiveView(app, state) };
    }
  },
  {
    method: 'POST',
    path: '/api/applications/outcomes/publish',
    roles: ['executive'],
    async handle({ state, json }) {
      const body = await json();
      const ids = Array.isArray(body.applicationIds) ? body.applicationIds : null;
      const targets = state.applications.filter(a => {
        if (!a.outcome || !a.assessment) return false;
        if (ids && !ids.includes(a.id)) return false;
        return !a.outcomePublished;
      });

      const createdAt = nowLocal();
      for (const app of targets) {
        app.outcomePublished = true;
        const notifId = `notif-${state.notifications.length + 1}`;
        const label = app.outcome === 'pass' ? 'Trúng tuyển' : 'Chưa phù hợp ở đợt này';
        state.notifications.unshift({
          id: notifId,
          userId: app.applicantId,
          applicationId: app.id,
          title: `Kết quả ứng tuyển ${app.positionName}`,
          message: `Hồ sơ ${app.id} (${app.positionName} · ${app.departmentName}) đã có kết quả: ${label}.`,
          outcome: app.outcome,
          read: false,
          createdAt
        });
      }

      return {
        publishedCount: targets.length,
        applications: targets.map(a => toExecutiveView(a, state))
      };
    }
  }
];
