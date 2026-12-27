import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useSession } from '../../shared/session.jsx';
import { dateTime, Notice, Page, Resource } from '../../shared/ui.jsx';
import './applications.css';

const STATUS_LABEL = {
  submitted: 'Đã nộp · Chờ duyệt',
  shortlisted: 'Qua vòng CV',
  rejected: 'Chưa phù hợp (Vòng CV)'
};

function ApplicationDetailContent({ application }) {
  const { api } = useSession();
  const [cvBusy, setCvBusy] = useState(false);
  const [cvError, setCvError] = useState('');

  async function openCv() {
    setCvBusy(true);
    setCvError('');
    try {
      const blob = await api(`/api/applications/${application.id}/cv`);
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank', 'noopener');
      setTimeout(() => URL.revokeObjectURL(url), 15000);
    } catch (err) {
      setCvError(err.message || 'Không tải được tệp CV.');
    } finally {
      setCvBusy(false);
    }
  }

  return (
    <section className="panel">
      <div className="apps-header">
        <div>
          <h2>{application.id} — {application.positionName}</h2>
          <p className="apps-subtitle">
            {application.departmentName} · Nộp lúc {dateTime(application.submittedAt)}
          </p>
        </div>
        <span className={'apps-pill ' + application.status}>
          {STATUS_LABEL[application.status] || application.status}
        </span>
      </div>

      <div className="apps-detail-section">
        <h3>Thông tin ứng viên</h3>
        <p><strong>Họ và tên:</strong> {application.studentName} ({application.studentId})</p>
        <p><strong>Email:</strong> {application.email}</p>
        <p><strong>Ngành / Năm học:</strong> {application.major} · {application.year}</p>
      </div>

      <div className="apps-detail-section">
        <h3>Bài giới thiệu động lực</h3>
        <p className="apps-motivation">{application.motivation}</p>
      </div>

      <div className="apps-detail-section">
        <h3>CV đính kèm</h3>
        <div className="apps-cv-box">
          <div>
            <strong>{application.cvFileName}</strong>
            <div style={{ fontSize: '0.875rem', color: 'var(--muted)' }}>Định dạng PDF</div>
          </div>
          <button type="button" className="button secondary small" disabled={cvBusy} onClick={openCv}>
            {cvBusy ? 'Đang mở…' : 'Xem CV (PDF)'}
          </button>
        </div>
        <Notice error>{cvError}</Notice>
      </div>

      <div className="apps-detail-section">
        <h3>Lịch phỏng vấn & Kết quả</h3>
        {application.interview ? (
          <p>
            <strong>Lịch phỏng vấn:</strong> {dateTime(application.interview.startsAt)} – {application.interview.endsAt.slice(11, 16)} · {application.interview.roomName}
            {application.interview.interviewerName && <><br /><strong>Người phỏng vấn:</strong> {application.interview.interviewerName}</>}
          </p>
        ) : (
          <p style={{ color: 'var(--muted)' }}>Chưa có lịch phỏng vấn được xác nhận.</p>
        )}
        {application.outcomePublished && application.outcome ? (
          <p>
            <strong>Kết quả chính thức:</strong>{' '}
            <span className={'apps-pill ' + application.outcome}>
              {application.outcome === 'pass' ? 'Đạt (Pass)' : 'Không đạt (Fail)'}
            </span>
          </p>
        ) : (
          <p style={{ color: 'var(--muted)' }}>Kết quả cuối cùng chưa được công bố.</p>
        )}
      </div>

      <div className="actions">
        <Link className="button secondary" to="/applicant/applications">Quay lại Hồ sơ của tôi</Link>
        <Link className="button quiet" to="/">Xem đợt tuyển</Link>
      </div>
    </section>
  );
}

export function ApplicationDetailPage() {
  const { id } = useParams();
  return (
    <Page title={`Chi tiết hồ sơ ${id}`}>
      <Resource path={`/api/applications/${encodeURIComponent(id)}`}>
        {({ application }) => <ApplicationDetailContent application={application} />}
      </Resource>
    </Page>
  );
}
