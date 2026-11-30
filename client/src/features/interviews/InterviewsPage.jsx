// C10 — the signed-in Interviewer's confirmed interviews. Calls GET /api/interviews (07-interviews.md).
// Owner: Nguyễn Thái Cường — 24127336.
import {Link} from 'react-router-dom';
import {Page,Resource,dateTime} from '../../shared/ui.jsx';
import './interviews.css';

export const timeSpan=item=>dateTime(item.startsAt)+'–'+item.endsAt.slice(11,16);

export function AssessmentPill({assessment}) {
  return assessment
    ? <span className="iv-pill done">Đã đánh giá</span>
    : <span className="iv-pill todo">Chưa đánh giá</span>;
}

export function InterviewsPage() {
  return <Page title="Buổi phỏng vấn của tôi">
    <Resource path="/api/interviews">{({interviews,confirmed})=>{
      if (!confirmed) return <p className="panel iv-empty">Lịch phỏng vấn chưa được xác nhận. Các buổi được giao sẽ hiện ở đây sau khi Ban điều hành xác nhận lịch.</p>;
      if (!interviews.length) return <p className="panel iv-empty">Bạn chưa được giao buổi phỏng vấn nào trong lịch đã xác nhận.</p>;
      return <ul className="iv-list">{interviews.map(item=><li key={item.applicationId} className="panel iv-card">
        <div className="iv-card-head">
          <h2>{item.studentName}</h2>
          <AssessmentPill assessment={item.assessment}/>
        </div>
        <dl className="iv-facts">
          <div><dt>Hồ sơ</dt><dd>{item.applicationId}</dd></div>
          <div><dt>Vị trí</dt><dd>{item.positionName} · {item.departmentName}</dd></div>
          <div><dt>Thời gian</dt><dd>{timeSpan(item)}</dd></div>
          <div><dt>Phòng</dt><dd>{item.roomName}</dd></div>
        </dl>
        <Link className="button secondary" to={'/interviewer/interviews/'+encodeURIComponent(item.applicationId)}>
          {item.assessment?'Xem đánh giá':'Xem hồ sơ và đánh giá'} {item.applicationId}
        </Link>
      </li>)}</ul>;
    }}</Resource>
  </Page>;
}
