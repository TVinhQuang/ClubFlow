// C10 interviewer schedule and assessments (docs/api/07-interviews.md). Owner: Nguyễn Thái Cường — 24127336.
import {ApiError, validate} from '../http.mjs';
import {assessmentErrors} from '../../shared/schedule.js';

const roles = ['interviewer'];
const confirmed = state => Boolean(state.campaign?.confirmed);
const rowFor = (state, applicationId) => (state.schedule?.rows || []).find(r => r.applicationId === applicationId);

/** List fields only: never the e-mail or the internal note. */
function item(app, row, state) {
  const room = state.setup.rooms.find(r => r.id === row.roomId);
  return {
    applicationId: app.id, studentName: app.studentName, positionId: app.positionId, positionName: app.positionName,
    departmentName: app.departmentName, startsAt: row.startsAt, endsAt: row.endsAt, roomId: row.roomId,
    roomName: room?.name ?? null, cvFileName: app.cvFileName, assessment: app.assessment ?? null
  };
}
const detail = (app, row, state) => ({
  ...item(app, row, state), year: app.year, major: app.major, motivation: app.motivation,
  canAssess: !app.assessment && state.clock.now >= row.endsAt
});

function findApplication(state, id) {
  const app = state.applications.find(a => a.id === id);
  if (!app) throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy hồ sơ ứng tuyển.');
  return app;
}
const noInterview = () => new ApiError(404, 'NOT_FOUND', 'Hồ sơ này chưa có buổi phỏng vấn đã xác nhận.');
const notYours = () => new ApiError(403, 'FORBIDDEN', 'Buổi phỏng vấn này được giao cho người khác.');

export default [
  {method: 'GET', path: '/api/interviews', roles, handle({state, user}) {
    if (!confirmed(state)) return {interviews: [], confirmed: false};
    const interviews = (state.schedule.rows || [])
      .filter(r => r.interviewerId === user.id)
      .map(r => [state.applications.find(a => a.id === r.applicationId), r])
      .filter(([app]) => app)
      .sort(([a, x], [b, y]) => x.startsAt.localeCompare(y.startsAt) || a.id.localeCompare(b.id))
      .map(([app, row]) => item(app, row, state));
    return {interviews, confirmed: true};
  }},
  {method: 'GET', path: '/api/interviews/:applicationId', roles, handle({state, user, params}) {
    const app = findApplication(state, params.applicationId);
    const row = confirmed(state) && rowFor(state, app.id);
    if (!row) throw noInterview();
    if (row.interviewerId !== user.id) throw notYours();
    return {interview: detail(app, row, state)};
  }},
  {method: 'POST', path: '/api/interviews/:applicationId/assessment', roles, status: 201, async handle({state, user, params, json}) {
    const body = await json();
    const app = findApplication(state, params.applicationId);
    const row = rowFor(state, app.id);
    if (confirmed(state) && !row) throw noInterview();
    // Before confirmation only the interviewer of the saved draft row learns that it is unconfirmed (S4).
    if (!confirmed(state) && row?.interviewerId !== user.id) throw noInterview();
    if (!confirmed(state)) throw new ApiError(409, 'NOT_CONFIRMED', 'Lịch phỏng vấn chưa được xác nhận.');
    if (row.interviewerId !== user.id) throw notYours();
    if (app.assessment) throw new ApiError(409, 'ALREADY_ASSESSED', 'Buổi phỏng vấn này đã có đánh giá.');
    if (state.clock.now < row.endsAt) {
      throw new ApiError(409, 'INTERVIEW_IN_PROGRESS', 'Chỉ có thể gửi đánh giá sau khi buổi phỏng vấn kết thúc.');
    }
    validate(assessmentErrors(body));
    app.assessment = {
      interviewerId: user.id, interviewerName: user.name, rating: body.rating,
      recommendation: body.recommendation, summary: body.summary.trim(), submittedAt: state.clock.now
    };
    return {interview: detail(app, row, state)};
  }}
];
