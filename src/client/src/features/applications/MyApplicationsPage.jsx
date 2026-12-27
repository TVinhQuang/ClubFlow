import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSession } from '../../shared/session.jsx';
import { dateTime, Notice, Page, Resource } from '../../shared/ui.jsx';
import './applications.css';

const STATUS_LABEL = {
  submitted: 'Đã nộp · Chờ duyệt',
  shortlisted: 'Qua vòng CV',
  rejected: 'Chưa phù hợp (Vòng CV)'
};

const OUTCOME_LABEL = {
  pass: 'Đạt (Pass)',
  fail: 'Không đạt (Fail)'
};

function NotificationsPanel({ initial }) {
  const { api } = useSession();
  const [items, setItems] = useState(initial.notifications || []);
  const [error, setError] = useState('');

  async function markRead(id) {
    setError('');
    try {
      const res = await api(`/api/notifications/${id}/read`, { method: 'PATCH' });
      setItems(prev => prev.map(n => (n.id === id ? res.notification : n)));
    } catch (err) {
      setError(err.message || 'Không thể cập nhật thông báo.');
    }
  }

  const unreadCount = items.filter(n => !n.read).length;

  return (
    <section className="panel" aria-label="Thông báo kết quả">
      <div className="apps-header" style={{ marginBottom: '12px' }}>
        <h2 style={{ margin: 0 }}>Thông báo ({unreadCount} chưa đọc)</h2>
      </div>
      <Notice error>{error}</Notice>
      {!items.length && <p>Chưa có thông báo kết quả.</p>}
      <div className="apps-notifications">
        {items.map(n => (
          <article key={n.id} className={'apps-notif-item' + (n.read ? '' : ' unread')}>
            <div>
              <strong>{n.title}</strong>
              <p style={{ margin: '4px 0' }}>{n.message}</p>
              <small style={{ color: 'var(--muted)' }}>{dateTime(n.createdAt)}</small>
            </div>
            <div className="actions">
              <Link className="button secondary small" to={'/applicant/applications/' + n.applicationId}>
                Xem hồ sơ
              </Link>
              {!n.read && (
                <button type="button" className="button quiet small" onClick={() => markRead(n.id)}>
                  Đánh dấu đã đọc
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function MyApplicationsPage() {
  return (
    <Page title="Hồ sơ của tôi">
      <Resource path="/api/notifications">
        {notifData => <NotificationsPanel initial={notifData} />}
      </Resource>

      <Resource path="/api/applications/mine">
        {({ applications, confirmed }) => (
          <section className="panel">
            <div className="apps-header">
              <div>
                <h2 style={{ marginBottom: '4px' }}>Danh sách hồ sơ đã nộp</h2>
                <p className="apps-subtitle">
                  Theo dõi trạng thái xét duyệt CV, lịch phỏng vấn sau khi xác nhận và kết quả chính thức.
                </p>
              </div>
              <Link className="button primary" to="/applicant/apply">Nộp thêm vị trí</Link>
            </div>

            {!applications.length ? (
              <div>
                <p>Bạn chưa có hồ sơ nào trong đợt tuyển hiện tại.</p>
                <Link className="button secondary" to="/">Xem đợt tuyển đang mở</Link>
              </div>
            ) : (
              <div className="apps-table-wrap">
                <table className="apps-table">
                  <thead>
                    <tr>
                      <th scope="col">Mã</th>
                      <th scope="col">Vị trí ứng tuyển</th>
                      <th scope="col">Vòng CV</th>
                      <th scope="col">Lịch phỏng vấn</th>
                      <th scope="col">Kết quả</th>
                      <th scope="col">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {applications.map(app => (
                      <tr key={app.id}>
                        <td data-label="Mã"><strong>{app.id}</strong></td>
                        <td data-label="Vị trí ứng tuyển">
                          <strong>{app.positionName}</strong>
                          <div style={{ fontSize: '0.875rem', color: 'var(--muted)' }}>{app.departmentName}</div>
                        </td>
                        <td data-label="Vòng CV">
                          <span className={'apps-pill ' + app.status}>
                            {STATUS_LABEL[app.status] || app.status}
                          </span>
                        </td>
                        <td data-label="Lịch phỏng vấn">
                          {confirmed && app.interview ? (
                            <div>
                              <strong>{dateTime(app.interview.startsAt)}</strong>
                              <div style={{ fontSize: '0.875rem', color: 'var(--muted)' }}>
                                {app.interview.roomName}
                              </div>
                              {app.interview.interviewerName && <small>Người phỏng vấn: {app.interview.interviewerName}</small>}
                            </div>
                          ) : (
                            <span style={{ color: 'var(--muted)' }}>
                              {app.status === 'shortlisted' ? 'Chờ xác nhận lịch' : '—'}
                            </span>
                          )}
                        </td>
                        <td data-label="Kết quả">
                          {app.outcomePublished && app.outcome ? (
                            <span className={'apps-pill ' + app.outcome}>
                              {OUTCOME_LABEL[app.outcome]}
                            </span>
                          ) : (
                            <span className="apps-pill neutral">Chưa công bố</span>
                          )}
                        </td>
                        <td data-label="Thao tác">
                          <Link className="button secondary small" to={'/applicant/applications/' + app.id}>
                            Chi tiết
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </Resource>
    </Page>
  );
}
