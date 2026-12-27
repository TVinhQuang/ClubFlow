import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSession } from '../../shared/session.jsx';
import { Notice, Page } from '../../shared/ui.jsx';
import { Dialog } from '../../shared/Dialog.jsx';
import { Assessment } from './Assessment.jsx';
import './applications.css';

export function OutcomesPage() {
  const { api } = useSession();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [version, setVersion] = useState(0);
  const [page, setPage] = useState(1);
  const [batch, setBatch] = useState(null);
  const path = '/api/applications?status=shortlisted&limit=10&page=' + page;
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
    api(path, { signal: controller.signal })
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
  }, [api, version, path]);

  function changePage(next) {
    setLoading(true);
    setMessage('');
    setFieldError(null);
    setPage(next);
  }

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
    if (busy || !batch?.length) return;
    setBusy(true);
    setMessage('');
    setFailed(false);
    try {
      // Check the decisions in the dialog again. A different window may have edited this page.
      const latest = await api(path);
      if (!batch.every(({id, outcome}) => latest.applications.some(app =>
        app.id === id && app.outcome === outcome && !app.outcomePublished))) {
        setData(latest);
        setFailed(true);
        setMessage('Kết quả đã thay đổi. Hãy kiểm tra lại danh sách trước khi công bố.');
        return;
      }
      const res = await api('/api/applications/outcomes/publish', {
        method: 'POST',
        body: { applicationIds: batch.map(app => app.id) }
      });
      setFailed(false);
      setMessage(
        res.publishedCount > 0
          ? `Đã công bố kết quả cho ${res.publishedCount} hồ sơ và gửi thông báo đến ứng viên.`
          : 'Không có hồ sơ mới cần công bố.'
      );
      setLoading(true);
      load();
    } catch (err) {
      setFailed(true);
      setMessage(err.message || 'Không công bố được kết quả.');
    } finally {
      setBatch(null);
      setBusy(false);
    }
  }

  const applications = data?.applications || [];
  const pending = applications.filter(a => a.outcome && !a.outcomePublished);
  const passCount = batch?.filter(app => app.outcome === 'pass').length ?? 0;

  return (
    <Page title="Công bố kết quả tuyển chọn">
      <div className="apps-header">
        <p className="apps-subtitle">
          Chỉ công bố những kết quả đã ghi nhận trên trang này. Mỗi hồ sơ sẽ nhận một thông báo.
        </p>
        <div className="actions">
          <Link className="button secondary" to="/executive/applications">Quay lại Duyệt hồ sơ</Link>
          <button
            type="button"
            className="button primary"
            disabled={busy || loading || Boolean(loadError) || !pending.length}
            onClick={() => setBatch(pending)}
          >
            Công bố kết quả ({pending.length})
          </button>
        </div>
      </div>

      <Dialog open={Boolean(batch)} title="Công bố kết quả tuyển chọn?" busy={busy} onClose={() => setBatch(null)}>
        {batch && <>
          <div className="dialog-body">
            <p><strong>{passCount} đạt · {batch.length - passCount} không đạt · {batch.length} thông báo</strong></p>
            <ul className="apps-publication-list">
              {batch.map(app => <li key={app.id}>
                <span><strong>{app.id} · {app.studentName}</strong><br />{app.positionName}</span>
                <span className={'apps-pill ' + app.outcome}>{app.outcome === 'pass' ? 'Đạt' : 'Không đạt'}</span>
              </li>)}
            </ul>
            <p className="apps-warning">Kết quả sẽ hiển thị cho ứng viên ngay và không thể sửa sau khi công bố.</p>
          </div>
          <div className="dialog-actions">
            <button type="button" className="button secondary" disabled={busy} onClick={() => setBatch(null)}>Hủy</button>
            <button type="button" className="button primary" disabled={busy} onClick={publishOutcomes}>
              {busy ? 'Đang công bố…' : 'Xác nhận công bố'}
            </button>
          </div>
        </>}
      </Dialog>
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
            <table className="apps-table apps-outcomes">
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
                    <td data-label="Mã"><strong>{app.id}</strong></td>
                    <td data-label="Ứng viên">
                      <strong>{app.studentName}</strong>
                      <div style={{ fontSize: '0.8125rem', color: 'var(--muted)' }}>{app.studentId}</div>
                    </td>
                    <td data-label="Vị trí">
                      <strong>{app.positionName}</strong>
                      <div style={{ fontSize: '0.8125rem', color: 'var(--muted)' }}>{app.departmentName}</div>
                    </td>
                    <td data-label="Đánh giá PV">
                      {app.assessment ? (
                        <Assessment value={app.assessment} />
                      ) : (
                        <span style={{ color: 'var(--muted)' }}>Chưa có đánh giá</span>
                      )}
                    </td>
                    <td data-label="Kết quả">
                      {app.outcome ? (
                        <span className={'apps-pill ' + app.outcome}>
                          {app.outcome === 'pass' ? 'Đạt (Pass)' : 'Không đạt (Fail)'}
                        </span>
                      ) : (
                        <span className="apps-pill neutral">Chưa chọn</span>
                      )}
                    </td>
                    <td data-label="Trạng thái">
                      {app.outcomePublished ? (
                        <span className="apps-pill pass">Đã công bố</span>
                      ) : (
                        <span className="apps-pill neutral">Chưa công bố</span>
                      )}
                    </td>
                    <td data-label="Ghi nhận">
                      <div className="actions">
                        <button
                          type="button"
                          className="button secondary small"
                          disabled={busy || loading || !app.assessment || app.outcomePublished || app.outcome === 'pass'}
                          aria-describedby={fieldError?.appId === app.id ? 'outcome-error-' + app.id : undefined}
                          onClick={() => recordOutcome(app.id, 'pass')}
                        >
                          Đạt (Pass)
                        </button>
                        <button
                          type="button"
                          className="button danger small"
                          disabled={busy || loading || !app.assessment || app.outcomePublished || app.outcome === 'fail'}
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
          {data.totalPages > 1 && <div className="apps-pagination">
            <span>Trang {data.page} / {data.totalPages} · {data.total} hồ sơ</span>
            <div className="actions">
              <button type="button" className="button secondary small" disabled={loading || busy || data.page <= 1}
                onClick={() => changePage(data.page - 1)}>Trang trước</button>
              <button type="button" className="button secondary small" disabled={loading || busy || data.page >= data.totalPages}
                onClick={() => changePage(data.page + 1)}>Trang sau</button>
            </div>
          </div>}
        </section>
      )}
    </Page>
  );
}
