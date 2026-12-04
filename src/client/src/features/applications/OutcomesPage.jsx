import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSession } from '../../shared/session.jsx';
import { Notice, Page } from '../../shared/ui.jsx';
import './applications.css';

export function OutcomesPage() {
  const { api } = useSession();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [version, setVersion] = useState(0);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [failed, setFailed] = useState(false);
  const [fieldError, setFieldError] = useState(null);

  const load = useCallback(() => {
    setVersion(v => v + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setLoadError(null);
    api('/api/applications?status=shortlisted&limit=50', { signal: controller.signal })
      .then(res => {
        if (controller.signal.aborted) return;
        setData(res);
        setLoading(false);
      })
      .catch(err => {
        if (controller.signal.aborted) return;
        setLoadError(err);
        setLoading(false);
      });
    return () => controller.abort();
  }, [api, version]);

  async function recordOutcome(appId, outcome) {
    if (busy) return;
    setBusy(true);
    setFieldError(null);
    setMessage('');
    setFailed(false);
    try {
      const res = await api(`/api/applications/${appId}/outcome`, {
        method: 'PATCH',
        body: { outcome }
      });
      setData(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          applications: prev.applications.map(a => (a.id === appId ? res.application : a))
        };
      });
      setMessage(`Đã ghi nhận kết quả ${outcome === 'pass' ? 'Đạt (Pass)' : 'Không đạt (Fail)'} cho hồ sơ ${appId}.`);
    } catch (err) {
      setFailed(true);
      if (err.fields?.outcome) setFieldError({appId,message:err.fields.outcome});
      setMessage(err.message || 'Không ghi nhận được kết quả.');
    } finally {
      setBusy(false);
    }
  }

  async function publishOutcomes() {
    if (busy) return;
    setBusy(true);
    setMessage('');
    setFailed(false);
    try {
      const res = await api('/api/applications/outcomes/publish', {
        method: 'POST',
        body: {}
      });
      setFailed(false);
      setMessage(
        res.publishedCount > 0
          ? `Đã công bố kết quả cho ${res.publishedCount} hồ sơ và gửi thông báo đến ứng viên.`
          : 'Không có hồ sơ mới cần công bố.'
      );
      load();
    } catch (err) {
      setFailed(true);
      setMessage(err.message || 'Không công bố được kết quả.');
    } finally {
      setBusy(false);
    }
  }

  const applications = data?.applications || [];
  const pendingPublishCount = applications.filter(a => a.outcome && !a.outcomePublished).length;

  return (
    <Page title="Công bố kết quả tuyển chọn">
      <div className="apps-header">
        <p className="apps-subtitle">
          Ghi nhận kết quả Đạt / Không đạt sau khi hồ sơ có đánh giá phỏng vấn. Khi công bố, ứng viên sẽ nhận thông báo.
        </p>
        <div className="actions">
          <Link className="button secondary" to="/executive/applications">Quay lại Duyệt hồ sơ</Link>
          <button
            type="button"
            className="button primary"
            disabled={busy || loading || pendingPublishCount === 0}
            onClick={publishOutcomes}
          >
            Công bố kết quả ({pendingPublishCount})
          </button>
        </div>
      </div>

      <Notice error={failed}>{message}</Notice>

      {loading && !data ? (
        <p role="status" className="panel feedback">Đang tải dữ liệu…</p>
      ) : loadError ? (
        <div role="alert" className="panel feedback">
          <p>{loadError.message || 'Không tải được danh sách ứng viên.'}</p>
          <button type="button" onClick={load}>Thử lại</button>
        </div>
      ) : !applications.length ? (
        <section className="panel">
          <p>Chưa có hồ sơ nào qua vòng CV để ghi nhận kết quả.</p>
          <Link className="button secondary" to="/executive/applications">Về danh sách duyệt hồ sơ</Link>
        </section>
      ) : (
        <section className="panel">
          <div className="apps-table-wrap">
            <table className="apps-table">
              <thead>
                <tr>
                  <th scope="col">Mã</th>
                  <th scope="col">Ứng viên</th>
                  <th scope="col">Vị trí</th>
                  <th scope="col">Đánh giá PV</th>
                  <th scope="col">Kết quả</th>
                  <th scope="col">Trạng thái công bố</th>
                  <th scope="col">Ghi nhận</th>
                </tr>
              </thead>
              <tbody>
                {applications.map(app => (
                  <tr key={app.id}>
                    <td><strong>{app.id}</strong></td>
                    <td>
                      <strong>{app.studentName}</strong>
                      <div style={{ fontSize: '0.8125rem', color: 'var(--muted)' }}>{app.studentId}</div>
                    </td>
                    <td>
                      <strong>{app.positionName}</strong>
                      <div style={{ fontSize: '0.8125rem', color: 'var(--muted)' }}>{app.departmentName}</div>
                    </td>
                    <td>
                      {app.assessment ? (
                        <span>{app.assessment.summary || app.assessment.recommendation || 'Đã đánh giá'}</span>
                      ) : (
                        <span style={{ color: 'var(--muted)' }}>Chưa có đánh giá</span>
                      )}
                    </td>
                    <td>
                      {app.outcome ? (
                        <span className={'apps-pill ' + app.outcome}>
                          {app.outcome === 'pass' ? 'Đạt (Pass)' : 'Không đạt (Fail)'}
                        </span>
                      ) : (
                        <span className="apps-pill neutral">Chưa chọn</span>
                      )}
                    </td>
                    <td>
                      {app.outcomePublished ? (
                        <span className="apps-pill pass">Đã công bố</span>
                      ) : (
                        <span className="apps-pill neutral">Chưa công bố</span>
                      )}
                    </td>
                    <td>
                      <div className="actions">
                        <button
                          type="button"
                          className="button secondary small"
                          disabled={busy || !app.assessment || app.outcomePublished || app.outcome === 'pass'}
                          aria-describedby={fieldError?.appId === app.id ? 'outcome-error-' + app.id : undefined}
                          onClick={() => recordOutcome(app.id, 'pass')}
                        >
                          Đạt (Pass)
                        </button>
                        <button
                          type="button"
                          className="button danger small"
                          disabled={busy || !app.assessment || app.outcomePublished || app.outcome === 'fail'}
                          aria-describedby={fieldError?.appId === app.id ? 'outcome-error-' + app.id : undefined}
                          onClick={() => recordOutcome(app.id, 'fail')}
                        >
                          Không đạt (Fail)
                        </button>
                      </div>
                      {fieldError?.appId === app.id && <small className="invalid" id={'outcome-error-' + app.id}>{fieldError.message}</small>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </Page>
  );
}
