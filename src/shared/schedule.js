// Interview scheduling rules (C8–C10), shared by the mock and the React client.
// Pure functions, no imports. Follows docs/api/06-schedule.md and 07-interviews.md.
// Owner: Nguyễn Thái Cường — 24127336. Adapted from the PA2 model (b297635).
//
// Inputs use the shapes of GET /api/campaigns/:id/schedule:
//   entries      [{applicationId, applicantId, studentName, positionId, positionName, slotIds, placement}]
//                placement is null or {startsAt, endsAt, roomId, interviewerId}
//   interviewers [{id, name, positionIds, slotIds}]  assigned interviewers, in C4 order
//   rooms        [{id, name}]                        rooms chosen in C4, in C4 order
//   slots        [{id, startsAt, endsAt}]            availability windows
//   settings     null or {date, windowStart, windowEnd, duration}

export const DURATIONS = [15, 20, 30];

export const REASONS = {
  noInterviewer: 'Chưa có người phỏng vấn được phân công cho vị trí này.',
  noDraft: 'Chưa có lịch nháp. Hãy tạo lịch nháp.',
  noCommonTime: 'Không có khung giờ chung giữa ứng viên và người phỏng vấn trong khung giờ đã chọn.',
  freeSlot: 'Còn khung giờ trống phù hợp; dùng + Gán giờ để xếp.',
  full: 'Không còn người phỏng vấn hoặc phòng trống vào các khung giờ phù hợp.'
};
export const WARNINGS = {
  'applicant-availability': 'Ngoài khung giờ ứng viên đã chọn.',
  'interviewer-availability': 'Ngoài khung giờ rảnh của người phỏng vấn.'
};
const KIND_ORDER = ['applicant', 'interviewer', 'room'];
const KIND_LABEL = {applicant: 'ứng viên', interviewer: 'người phỏng vấn', room: 'phòng'};

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const isTime = value => typeof value === 'string' && TIME.test(value);
const toMinutes = time => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
const toTime = minutes => String(Math.floor(minutes / 60)).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0');

function isDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00Z');
  return Number.isFinite(+date) && date.toISOString().slice(0, 10) === value;
}
const isDateTime = value => typeof value === 'string' && value.length === 16 && value[10] === 'T' && isDate(value.slice(0, 10)) && isTime(value.slice(11));

/** `YYYY-MM-DDTHH:mm` plus minutes, on the same date. */
export function addMinutes(dateTime, minutes) {
  return dateTime.slice(0, 11) + toTime(toMinutes(dateTime.slice(11)) + minutes);
}

/** Two interviews overlap when each starts before the other ends. */
export const overlaps = (a, b) => a.startsAt < b.endsAt && b.startsAt < a.endsAt;

/** True when [startsAt, endsAt] lies inside one of the windows with the given IDs. */
export function insideWindows(slotIds, slots, startsAt, endsAt) {
  return (slotIds || []).some(id => {
    const slot = (slots || []).find(s => s.id === id);
    return Boolean(slot) && slot.startsAt <= startsAt && endsAt <= slot.endsAt;
  });
}

/** Field errors for the body of POST …/schedule/generate. */
export function settingsErrors(body, slots = []) {
  const errors = {};
  const input = body && typeof body === 'object' ? body : {};
  if (!isDate(input.date)) errors.date = 'Chọn ngày phỏng vấn hợp lệ.';
  else if (!slots.some(s => s.startsAt.slice(0, 10) === input.date)) errors.date = 'Ngày này không có khung giờ rảnh nào.';
  if (!isTime(input.windowStart)) errors.windowStart = 'Chọn giờ bắt đầu hợp lệ.';
  const duration = DURATIONS.includes(input.duration) ? input.duration : null;
  if (!duration) errors.duration = 'Thời lượng phải là 15, 20 hoặc 30 phút.';
  if (!isTime(input.windowEnd)) errors.windowEnd = 'Chọn giờ kết thúc hợp lệ.';
  else if (isTime(input.windowStart)) {
    const length = toMinutes(input.windowEnd) - toMinutes(input.windowStart);
    if (length <= 0) errors.windowEnd = 'Giờ kết thúc phải sau giờ bắt đầu.';
    else if (duration && length < duration) errors.windowEnd = 'Khung giờ ngắn hơn một buổi phỏng vấn.';
  }
  return errors;
}

/** Only the four settings keys, for storage. */
export const pickSettings = ({date, windowStart, windowEnd, duration}) => ({date, windowStart, windowEnd, duration});

/** Candidate start times: windowStart, + duration, … while the interview ends by windowEnd. */
export function startTimes(settings) {
  if (!settings) return [];
  const list = [];
  const end = toMinutes(settings.windowEnd);
  for (let t = toMinutes(settings.windowStart); t + settings.duration <= end; t += settings.duration) {
    list.push(settings.date + 'T' + toTime(t));
  }
  return list;
}

const byId = (a, b) => (a.applicationId < b.applicationId ? -1 : a.applicationId > b.applicationId ? 1 : 0);
const qualified = (interviewers, positionId) => interviewers.filter(iv => (iv.positionIds || []).includes(positionId));

/** The first free (interviewer, room) at a start time for one entry, or null. */
function freeCombination(entry, startsAt, {interviewers, rooms, slots, settings, placed}) {
  const endsAt = addMinutes(startsAt, settings.duration);
  const time = {startsAt, endsAt};
  if (!insideWindows(entry.slotIds, slots, startsAt, endsAt)) return null;
  const busy = placed.filter(p => p.entry.applicationId !== entry.applicationId && overlaps(p.placement, time));
  if (busy.some(p => p.entry.applicantId === entry.applicantId)) return null;
  for (const iv of qualified(interviewers, entry.positionId)) {
    if (!insideWindows(iv.slotIds, slots, startsAt, endsAt)) continue;
    if (busy.some(p => p.placement.interviewerId === iv.id)) continue;
    for (const room of rooms) {
      if (busy.some(p => p.placement.roomId === room.id)) continue;
      return {startsAt, endsAt, roomId: room.id, interviewerId: iv.id};
    }
  }
  return null;
}

/** First-fit generation (06-schedule.md). Returns stored rows {applicationId, startsAt, endsAt, roomId, interviewerId}. */
export function generateRows({entries, interviewers, rooms, slots, settings}) {
  const placed = [];
  const times = startTimes(settings);
  for (const entry of [...entries].sort(byId)) {
    for (const startsAt of times) {
      const placement = freeCombination(entry, startsAt, {interviewers, rooms, slots, settings, placed});
      if (placement) { placed.push({entry, placement}); break; }
    }
  }
  return placed.map(({entry, placement}) => ({applicationId: entry.applicationId, ...placement}));
}

function unassignedReason(entry, context) {
  const {interviewers, slots, settings} = context;
  const ivs = qualified(interviewers, entry.positionId);
  if (!ivs.length) return REASONS.noInterviewer;
  if (!settings) return REASONS.noDraft;
  const times = startTimes(settings);
  const fits = times.filter(startsAt => {
    const endsAt = addMinutes(startsAt, settings.duration);
    return insideWindows(entry.slotIds, slots, startsAt, endsAt) && ivs.some(iv => insideWindows(iv.slotIds, slots, startsAt, endsAt));
  });
  if (!fits.length) return REASONS.noCommonTime;
  if (fits.some(startsAt => freeCombination(entry, startsAt, context))) return REASONS.freeSlot;
  return REASONS.full;
}

/** Every row of the answer: state, reason, conflicts and warnings computed from the placements. */
export function evaluateRows({entries, interviewers = [], rooms = [], slots = [], settings = null}) {
  const sorted = [...entries].sort(byId);
  const placed = sorted.filter(e => e.placement).map(entry => ({entry, placement: entry.placement}));
  const context = {interviewers, rooms, slots, settings, placed};
  const roomNames = {};
  for (const room of rooms) roomNames[room.id] = room.name;
  const ivNames = {};
  for (const iv of interviewers) ivNames[iv.id] = iv.name;
  return sorted.map(entry => {
    const base = {
      applicationId: entry.applicationId, applicantId: entry.applicantId, studentName: entry.studentName,
      positionId: entry.positionId, positionName: entry.positionName, slotIds: [...(entry.slotIds || [])]
    };
    const p = entry.placement;
    if (!p) {
      return {...base, startsAt: null, endsAt: null, roomId: null, roomName: null, interviewerId: null, interviewerName: null,
        state: 'unassigned', reason: unassignedReason(entry, context), conflicts: [], warnings: []};
    }
    const conflicts = [];
    for (const other of placed) {
      if (other.entry.applicationId === entry.applicationId || !overlaps(other.placement, p)) continue;
      if (other.entry.applicantId === entry.applicantId) conflicts.push({applicationId: other.entry.applicationId, kind: 'applicant'});
      if (other.placement.interviewerId === p.interviewerId) conflicts.push({applicationId: other.entry.applicationId, kind: 'interviewer'});
      if (other.placement.roomId === p.roomId) conflicts.push({applicationId: other.entry.applicationId, kind: 'room'});
    }
    conflicts.sort((a, b) => byId(a, b) || KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind));
    const warnings = [];
    if (!insideWindows(entry.slotIds, slots, p.startsAt, p.endsAt)) warnings.push({kind: 'applicant-availability', message: WARNINGS['applicant-availability']});
    const iv = interviewers.find(i => i.id === p.interviewerId);
    if (!iv || !insideWindows(iv.slotIds, slots, p.startsAt, p.endsAt)) warnings.push({kind: 'interviewer-availability', message: WARNINGS['interviewer-availability']});
    return {...base, startsAt: p.startsAt, endsAt: p.endsAt, roomId: p.roomId, roomName: roomNames[p.roomId] ?? null,
      interviewerId: p.interviewerId, interviewerName: ivNames[p.interviewerId] ?? null,
      state: conflicts.length ? 'conflict' : 'proposed',
      reason: conflicts.length ? conflicts.map(c => 'Trùng ' + KIND_LABEL[c.kind] + ' với ' + c.applicationId + '.').join(' ') : null,
      conflicts, warnings};
  });
}

/** Map each application that cannot be confirmed to its reason. */
export function blockingApplications(rows) {
  const fields = {};
  for (const row of rows) {
    if (row.state !== 'proposed') fields[row.applicationId] = row.reason;
    else if (row.warnings.length) fields[row.applicationId] = row.warnings.map(warning => warning.message).join(' ');
  }
  return fields;
}

/** Field errors for the body of PUT …/schedule, keyed rows.<index>.<field>. */
export function rowsErrors(body, {entries, interviewers = [], rooms = [], settings}) {
  const errors = {};
  if (!body || !Array.isArray(body.rows)) return {rows: 'Danh sách lịch không hợp lệ.'};
  const seen = new Set();
  const times = new Set(startTimes(settings));
  body.rows.forEach((row, i) => {
    const key = field => 'rows.' + i + '.' + field;
    const item = row && typeof row === 'object' ? row : {};
    const entry = entries.find(e => e.applicationId === item.applicationId);
    if (typeof item.applicationId !== 'string' || !entry) errors[key('applicationId')] = 'Chọn hồ sơ đã qua vòng CV.';
    else if (seen.has(item.applicationId)) errors[key('applicationId')] = 'Mỗi hồ sơ chỉ có một buổi phỏng vấn.';
    seen.add(item.applicationId);
    if (!isDateTime(item.startsAt) || !times.has(item.startsAt)) errors[key('startsAt')] = 'Chọn giờ bắt đầu nằm trong khung giờ của lịch nháp.';
    if (!rooms.some(r => r.id === item.roomId)) errors[key('roomId')] = 'Chọn phòng đã cấu hình.';
    const ivs = entry ? qualified(interviewers, entry.positionId) : interviewers;
    if (!ivs.some(iv => iv.id === item.interviewerId)) errors[key('interviewerId')] = 'Chọn người phỏng vấn phụ trách vị trí này.';
  });
  return errors;
}

/** Stored rows for a valid PUT body. */
export function placeRows(rows, settings) {
  return rows.map(r => ({applicationId: r.applicationId, startsAt: r.startsAt, endsAt: addMinutes(r.startsAt, settings.duration), roomId: r.roomId, interviewerId: r.interviewerId}));
}

const STATE_LABEL = {proposed: 'Đề xuất', unassigned: 'Chưa xếp', conflict: 'Xung đột'};

/** CSV text (UTF-8 BOM, CRLF) of the rows shown, for the browser export. */
export function scheduleCsv(rows, {confirmed = false} = {}) {
  const header = ['Mã hồ sơ', 'Ứng viên', 'Vị trí', 'Bắt đầu', 'Kết thúc', 'Phòng', 'Người phỏng vấn', 'Trạng thái', 'Ghi chú'];
  const lines = [header, ...rows.map(r => [
    r.applicationId, r.studentName, r.positionName, r.startsAt, r.endsAt, r.roomName, r.interviewerName,
    confirmed && r.state === 'proposed' ? 'Đã xác nhận' : STATE_LABEL[r.state] || r.state,
    [r.reason, ...(r.warnings || []).map(w => w.message)].filter(Boolean).join(' ')
  ])];
  return '﻿' + lines.map(line => line.map(cell => '"' + String(cell ?? '').replaceAll('"', '""') + '"').join(',')).join('\r\n');
}

export const MAX_SUMMARY = 1000;

/** Field errors for the body of POST /api/interviews/:applicationId/assessment. */
export function assessmentErrors(body) {
  const errors = {};
  const input = body && typeof body === 'object' ? body : {};
  if (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5) errors.rating = 'Chọn điểm từ 1 đến 5.';
  if (!['pass', 'fail'].includes(input.recommendation)) errors.recommendation = 'Chọn đề xuất Đạt hoặc Không đạt.';
  const summary = typeof input.summary === 'string' ? input.summary.trim() : '';
  if (!summary || summary.length > MAX_SUMMARY) errors.summary = 'Nhập nhận xét (1–' + MAX_SUMMARY + ' ký tự).';
  else if (summary.includes('\u0000')) errors.summary = 'Nhận xét chứa ký tự không hợp lệ.';
  return errors;
}
