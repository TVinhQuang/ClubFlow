// C8–C9 interview schedule (docs/api/06-schedule.md). Owner: Nguyễn Thái Cường — 24127336.
import {ApiError, requireCampaign, validate} from '../http.mjs';
import {
  blockingApplications, evaluateRows, generateRows, pickSettings, placeRows, rowsErrors, settingsErrors
} from '../../shared/schedule.js';

const roles = ['executive'];
const path = '/api/campaigns/:id/schedule';
/** The catalogs of the scheduling inputs, from C4 (state.setup). */
export function context(state) {
  const setup = state.setup;
  const rooms = setup.settings.roomIds.map(id => setup.rooms.find(r => r.id === id)).filter(Boolean)
    .map(({id, name}) => ({id, name}));
  const interviewers = setup.settings.assignments.map(a => {
    const person = setup.interviewers.find(i => i.id === a.interviewerId);
    return person && {id: person.id, name: person.name, positionIds: [...a.positionIds], slotIds: [...a.slotIds]};
  }).filter(Boolean);
  const slots = setup.slots.map(({id, startsAt, endsAt}) => ({id, startsAt, endsAt}));
  return {rooms, interviewers, slots};
}

/** One entry per Shortlisted application, with its stored placement if any. */
export function entries(state) {
  return state.applications.filter(a => a.status === 'shortlisted').map(a => {
    const row = state.schedule.rows.find(r => r.applicationId === a.id);
    return {
      applicationId: a.id, applicantId: a.applicantId, studentName: a.studentName,
      positionId: a.positionId, positionName: a.positionName, slotIds: a.slotIds,
      placement: row ? {startsAt: row.startsAt, endsAt: row.endsAt, roomId: row.roomId, interviewerId: row.interviewerId} : null
    };
  });
}

function defaults(state, slots) {
  const sorted = [...slots].sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const date = sorted[0]?.startsAt.slice(0, 10) ?? null;
  const day = sorted.filter(s => s.startsAt.slice(0, 10) === date);
  return {
    date,
    windowStart: day.length ? day.map(s => s.startsAt.slice(11)).sort()[0] : null,
    windowEnd: day.length ? day.map(s => s.endsAt.slice(11)).sort().at(-1) : null,
    duration: state.setup.settings.duration
  };
}

function evaluate(state) {
  return evaluateRows({entries: entries(state), ...context(state), settings: state.schedule.settings});
}

function needsRegeneration(state) {
  const {settings,needsRegeneration} = state.schedule;
  return Boolean(settings && (needsRegeneration || settings.duration !== state.setup.settings.duration));
}

function requireCurrentDraft(state) {
  if (needsRegeneration(state)) {
    throw new ApiError(409,'SCHEDULE_STALE','Cấu hình phỏng vấn đã đổi. Hãy tạo lại lịch nháp.');
  }
}

function reviewProgress(state, campaign) {
  const closesAt = campaign.published?.closesAt ?? null;
  return {
    awaitingReview: state.applications.filter(a => a.status === 'submitted').map(a => a.id).sort(),
    closesAt,
    applicationsClosed: Boolean(closesAt) && state.clock.now > closesAt
  };
}

function view(state, id) {
  const campaign = requireCampaign(state, id);
  const {rooms, interviewers, slots} = context(state);
  const {settings, savedAt, confirmedAt} = state.schedule;
  return {
    schedule: {settings, savedAt, confirmedAt, needsRegeneration: needsRegeneration(state)},
    defaults: defaults(state, slots),
    rows: evaluate(state),
    rooms, interviewers, slots,
    review: reviewProgress(state, campaign),
    confirmed: campaign.confirmed
  };
}

function requireShortlisted(state) {
  if (!entries(state).length) throw new ApiError(409, 'NO_SHORTLISTED', 'Chưa có hồ sơ nào qua vòng CV để xếp lịch.');
}

export default [
  {method: 'GET', path, roles, handle: ({state, params}) => view(state, params.id)},
  {method: 'POST', path: path + '/generate', roles, async handle({state, params, json}) {
    const body = await json();
    requireCampaign(state, params.id, true);
    const {slots} = context(state);
    validate(settingsErrors(body, slots));
    requireShortlisted(state);
    const settings = pickSettings(body);
    const rows = generateRows({entries: entries(state), ...context(state), settings});
    state.setup.settings.duration = settings.duration;
    state.schedule = {settings,rows,savedAt:state.clock.now,confirmedAt:null,needsRegeneration:false};
    return view(state, params.id);
  }},
  {method: 'PUT', path, roles, async handle({state, params, json}) {
    const body = await json();
    requireCampaign(state, params.id, true);
    requireCurrentDraft(state);
    const settings = state.schedule.settings;
    if (!settings) throw new ApiError(409, 'NO_DRAFT', 'Hãy tạo lịch nháp trước khi lưu thay đổi.');
    validate(rowsErrors(body, {entries: entries(state), ...context(state), settings}));
    state.schedule.rows = placeRows(body.rows, settings);
    state.schedule.savedAt = state.clock.now;
    return view(state, params.id);
  }},
  {method: 'POST', path: path + '/confirm', roles, async handle({state, params, json}) {
    await json();
    const campaign = requireCampaign(state, params.id, true);
    requireCurrentDraft(state);
    requireShortlisted(state);
    const blocking = blockingApplications(evaluate(state));
    if (Object.keys(blocking).length) {
      throw new ApiError(409, 'SCHEDULE_NOT_READY', 'Còn hồ sơ có lịch phỏng vấn chưa hợp lệ.', blocking);
    }
    const review = reviewProgress(state, campaign);
    if (!review.applicationsClosed) {
      throw new ApiError(409, 'APPLICATIONS_OPEN', 'Chỉ xác nhận lịch sau khi đợt tuyển đóng nhận hồ sơ.');
    }
    if (review.awaitingReview.length) {
      throw new ApiError(409, 'REVIEW_INCOMPLETE', 'Còn hồ sơ chưa duyệt: ' + review.awaitingReview.join(', ') + '.');
    }
    // Drop rows of applications that left the shortlist after the draft was saved, so interviewFor
    // and /api/interviews only ever see confirmed interviews of Shortlisted applications.
    const shortlisted = new Set(entries(state).map(e => e.applicationId));
    state.schedule.rows = state.schedule.rows.filter(r => shortlisted.has(r.applicationId));
    state.schedule.confirmedAt = state.clock.now;
    campaign.confirmed = true;
    return view(state, params.id);
  }}
];
