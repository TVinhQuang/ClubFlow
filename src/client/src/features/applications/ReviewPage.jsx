import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSession } from '../../shared/session.jsx';
import { dateTime, Notice, Page, Resource } from '../../shared/ui.jsx';
import { CvPreview } from './CvPreview.jsx';
import { Dialog } from '../../shared/Dialog.jsx';
import { Assessment } from './Assessment.jsx';
import './applications.css';

const STATUS_LABELS = {
  submitted: 'Chờ duyệt',
  shortlisted: 'Qua vòng CV',
  rejected: 'Đã loại'
};

export function ReviewPage() {
  return (
    <Page title="Duyệt hồ sơ ứng tuyển">
      <Resource path="/api/campaigns/current">
        {({campaign}) => <ReviewList campaign={campaign} />}
      </Resource>
    </Page>
  );
}

function ReviewList({campaign}) {
  const { api } = useSession();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [positionFilter, setPositionFilter] = useState('all');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  const [selectedId, setSelectedId] = useState(null);
  const [noteText, setNoteText] = useState('');
  const [noteDirty, setNoteDirty] = useState(false);
  const [leaveDrawer, setLeaveDrawer] = useState(null);
  const [noteError, setNoteError] = useState('');

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [version, setVersion] = useState(0);

  const [actionBusy, setActionBusy] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [feedbackError, setFeedbackError] = useState(false);
  const drawerTitle = useRef(null);
  const drawerOpener = useRef(null);

  const buildPath = useCallback(() => {
    const params = new URLSearchParams({
      status: statusFilter,
      positionId: positionFilter,
      sort,
      page: String(page),
      limit: '5'
    });
    if (query.trim()) params.set('search', query.trim());
    return `/api/applications?${params.toString()}`;
  }, [query, statusFilter, positionFilter, sort, page]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setLoadError(null);
    const timer = setTimeout(() => {
      api(buildPath(), { signal: controller.signal }).then(appsRes => {
        if (controller.signal.aborted) return;
        setData(appsRes);
        setPage(appsRes.page);
        setLoading(false);
      }).catch(err => {
        if (controller.signal.aborted) return;
        setLoadError(err);
        setLoading(false);
      });
    }, 200);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [api, buildPath, version]);

  const applications = data?.applications || [];
  const currentPage = data?.page ?? page;

  useEffect(() => {
    if (!noteDirty) return;
    const warn = event => { event.preventDefault(); event.returnValue = true; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [noteDirty]);
  const selectedApp = applications.find(a => a.id === selectedId) || null;

  useEffect(() => {
    if (selectedId) drawerTitle.current?.focus();
  }, [selectedId]);

  useEffect(() => {
    if (selectedApp && !noteDirty) {
      setNoteText(selectedApp.internalNote || '');
    }
  }, [selectedApp, noteDirty]);

  const stats = data?.stats || { total: 0, submitted: 0, shortlisted: 0, rejected: 0, uniqueApplicants: 0 };

  const positions = (campaign?.departments || []).flatMap(d => d.positions || []);

  function openDrawer(app, opener, discard = false) {
    if (actionBusy) return;
    if (selectedId === app.id) {
      drawerTitle.current?.focus();
      return;
    }
    if (noteDirty && !discard) {
      setLeaveDrawer({ app, opener });
      return;
    }
    drawerOpener.current = opener;
    setSelectedId(app.id);
    setNoteText(app.internalNote || '');
    setNoteDirty(false);
    setNoteError('');
    setFeedback('');
  }

  function closeDrawer(discard = false) {
    if (actionBusy) return;
    if (noteDirty && !discard) {
      setLeaveDrawer({});
      return;
    }
    setSelectedId(null);
    setNoteDirty(false);
    drawerOpener.current?.focus();
  }

  async function updateScreening(appId, payload, successMessage) {
    if (actionBusy || data?.confirmed) return;
    setNoteError('');
    if (noteDirty) payload = { ...payload, internalNote: noteText };
    if (payload.internalNote?.length > 2000) {
      setNoteError('Ghi chú nội bộ tối đa 2000 ký tự.');
      return;
    }
    setActionBusy(true);
    setFeedback('');
    setFeedbackError(false);
    try {
      const res = await api(`/api/applications/${appId}/screening`, {
        method: 'PATCH',
        body: payload
      });
      setData(prev => {
        if (!prev) return prev;
        const nextList = prev.applications.map(item => (item.id === appId ? res.application : item));
        return { ...prev, applications: nextList };
      });
      setNoteDirty(false);
      setNoteText(res.application.internalNote || '');
      setFeedback(successMessage);
      setVersion(v => v + 1);
    } catch (err) {
      setNoteError(err.fields?.internalNote || '');
      setFeedbackError(true);
      setFeedback(err.message || 'Không thể cập nhật hồ sơ.');
    } finally {
      setActionBusy(false);
    }
  }

  async function exportCsv() {
    setFeedback('');
    setFeedbackError(false);
    try {
      const params = new URLSearchParams({ status: statusFilter, positionId: positionFilter, sort });
      if (query.trim()) params.set('search', query.trim());
      const blob = await api(`/api/applications/export?${params.toString()}`);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'clubflow-applications.csv';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setFeedback('Đã xuất danh sách hồ sơ ra tệp CSV.');
    } catch (err) {
      setFeedbackError(true);
      setFeedback(err.message || 'Không xuất được tệp CSV.');
    }
  }

  return (
    <>
      <div className="apps-header">
        <div>
          <p className="apps-subtitle">
            {campaign ? `${campaign.name} · ${campaign.club} · Hạn nộp ${dateTime(campaign.closesAt)}` : 'Xem xét CV và chọn ứng viên phù hợp cho vòng phỏng vấn.'}
          </p>
        </div>
        <div className="actions">
          <button type="button" className="button secondary" onClick={exportCsv} disabled={loading || Boolean(loadError)}>
            Xuất CSV
          </button>
          <Link className="button secondary" to="/executive/results">
            Công bố kết quả
          </Link>
        </div>
      </div>

      {loading && !data ? (
        <p role="status" className="panel feedback">Đang tải dữ liệu…</p>
      ) : loadError ? (
        <div role="alert" className="panel feedback">
          <p>{loadError.message || 'Không tải được danh sách hồ sơ.'}</p>
          <button type="button" onClick={() => setVersion(v => v + 1)}>Thử lại</button>
        </div>
      ) : (
        <>
          {data?.confirmed && (
            <Notice>
              Lịch phỏng vấn đã xác nhận. Trạng thái duyệt CV hiện ở chế độ chỉ đọc.
            </Notice>
          )}

          <div className="apps-stats" role="region" aria-label="Thống kê hồ sơ">
            <div className="apps-stat-card">
              <div className="apps-stat-label"><span className="apps-stat-dot neutral" />Tổng hồ sơ</div>
              <span className="apps-stat-value">{stats.total}</span>
              <span className="apps-stat-hint">Từ {stats.uniqueApplicants} ứng viên</span>
            </div>
            <div className="apps-stat-card">
              <div className="apps-stat-label"><span className="apps-stat-dot amber" />Chờ duyệt</div>
              <span className="apps-stat-value">{stats.submitted}</span>
              <span className="apps-stat-hint">{stats.submitted ? 'Cần xem xét' : 'Đã duyệt hết'}</span>
            </div>
            <div className="apps-stat-card">
              <div className="apps-stat-label"><span className="apps-stat-dot success" />Qua vòng CV</div>
              <span className="apps-stat-value">{stats.shortlisted}</span>
              <span className="apps-stat-hint">Đủ điều kiện xếp lịch</span>
            </div>
            <div className="apps-stat-card">
              <div className="apps-stat-label"><span className="apps-stat-dot danger" />Đã loại</div>
              <span className="apps-stat-value">{stats.rejected}</span>
              <span className="apps-stat-hint">Dừng ở vòng CV</span>
            </div>
          </div>

          <Notice error={feedbackError}>{feedback}</Notice>

          <div className={'apps-review-grid' + (selectedApp ? '' : ' drawer-closed')}>
            <section className="panel apps-list-panel" aria-label="Danh sách hồ sơ">
              <fieldset aria-label="Tùy chọn hiển thị danh sách" className="form-fields" disabled={actionBusy || noteDirty}>
                <div className="apps-toolbar">
                  <div className="field">
                    <label htmlFor="review-search">Tìm kiếm</label>
                    <input
                      id="review-search"
                      type="search"
                      placeholder="Tên, MSSV, mã hồ sơ…"
                      value={query}
                      onChange={e => {
                        setQuery(e.target.value);
                        setPage(1);
                      }}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="review-position">Lọc vị trí</label>
                    <select
                      id="review-position"
                      value={positionFilter}
                      onChange={e => {
                        setPositionFilter(e.target.value);
                        setPage(1);
                      }}
                    >
                      <option value="all">Tất cả vị trí</option>
                      {positions.map(p => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="review-sort">Sắp xếp</label>
                    <select
                      id="review-sort"
                      value={sort}
                      onChange={e => {
                        setSort(e.target.value);
                        setPage(1);
                      }}
                    >
                      <option value="newest">Mới nhất</option>
                      <option value="oldest">Cũ nhất</option>
                      <option value="name">Tên A–Z</option>
                    </select>
                  </div>
                </div>

                <div className="apps-tabs" role="group" aria-label="Lọc theo trạng thái">
                  {[
                    ['all', 'Tất cả', stats.total],
                    ['submitted', 'Chờ duyệt', stats.submitted],
                    ['shortlisted', 'Qua vòng CV', stats.shortlisted],
                    ['rejected', 'Đã loại', stats.rejected]
                  ].map(([key, label, count]) => (
                    <button
                      key={key}
                      type="button"
                      className={'apps-tab' + (statusFilter === key ? ' active' : '')}
                      aria-pressed={statusFilter === key}
                      onClick={() => {
                        setStatusFilter(key);
                        setPage(1);
                      }}
                    >
                      <span>{label}</span>
                      <span>({count})</span>
                    </button>
                  ))}
                </div>

              </fieldset>
              {noteDirty && <p className="apps-subtitle">Hãy lưu ghi chú hoặc đóng chi tiết trước khi đổi bộ lọc.</p>}
              {!applications.length ? (
                <div style={{ padding: '24px 0', textAlign: 'center', color: 'var(--muted)' }}>
                  <p>Không có hồ sơ nào phù hợp với điều kiện hiện tại.</p>
                  {(statusFilter !== 'all' || positionFilter !== 'all' || query) && (
                    <button
                      type="button"
                      className="button secondary small"
                      onClick={() => {
                        setStatusFilter('all');
                        setPositionFilter('all');
                        setQuery('');
                        setPage(1);
                      }}
                    >
                      Xóa bộ lọc
                    </button>
                  )}
                </div>
              ) : (
                <div className="apps-table-wrap">
                  <table className="apps-table">
                    <thead>
                      <tr>
                        <th scope="col">Ứng viên</th>
                        <th scope="col">Vị trí</th>
                        <th scope="col">Trạng thái</th>
                        <th scope="col">Chi tiết</th>
                      </tr>
                    </thead>
                    <tbody>
                      {applications.map(app => (
                        <tr key={app.id} className={selectedId === app.id ? 'is-selected' : ''}>
                          <td data-label="Ứng viên">
                            <button
                              type="button"
                              className="apps-person-btn"
                              onClick={event => openDrawer(app, event.currentTarget)}
                            >
                              <strong>{app.studentName}</strong>
                              <small>{app.studentId} · {app.id}</small>
                            </button>
                          </td>
                          <td data-label="Vị trí">
                            <strong>{app.positionName}</strong>
                            <div style={{ fontSize: '0.8125rem', color: 'var(--muted)' }}>{app.departmentName}</div>
                          </td>
                          <td data-label="Trạng thái">
                            <span className={'apps-pill ' + app.status}>
                              {STATUS_LABELS[app.status] || app.status}
                            </span>
                          </td>
                          <td data-label="Chi tiết">
                            <button
                              type="button"
                              className="button secondary small"
                              onClick={event => openDrawer(app, event.currentTarget)}
                            >
                              Xem hồ sơ
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="apps-pagination">
                <span>
                  Hiển thị {applications.length} / {data?.total ?? applications.length} hồ sơ · Trang {data?.page || 1} / {data?.totalPages || 1}
                </span>
                <div className="actions">
                  <button
                    type="button"
                    className="button secondary small"
                    disabled={actionBusy || noteDirty || loading || currentPage <= 1}
                    onClick={() => setPage(currentPage - 1)}
                  >
                    Trang trước
                  </button>
                  <button
                    type="button"
                    className="button secondary small"
                    disabled={actionBusy || noteDirty || loading || currentPage >= (data?.totalPages || 1)}
                    onClick={() => setPage(currentPage + 1)}
                  >
                    Trang sau
                  </button>
                </div>
              </div>
            </section>

            {selectedApp && (
              <aside className="panel apps-drawer" aria-labelledby="review-drawer-title" onKeyDown={event => {
                if (event.key === 'Escape') {
                  // Do not let this Escape also cancel the discard dialog it just opened.
                  event.preventDefault();
                  closeDrawer();
                }
              }}>
                <div className="apps-drawer-head">
                  <h2 id="review-drawer-title" tabIndex={-1} ref={drawerTitle}>{selectedApp.id} · {selectedApp.studentName}</h2>
                  <button type="button" className="button quiet small" disabled={actionBusy} onClick={() => closeDrawer()}>
                    Đóng chi tiết
                  </button>
                </div>

                <div className="apps-detail-section">
                  <h3>Thông tin ứng viên</h3>
                  <p><strong>MSSV:</strong> {selectedApp.studentId} · {selectedApp.year}</p>
                  <p><strong>Ngành:</strong> {selectedApp.major}</p>
                  <p><strong>Email:</strong> {selectedApp.email}</p>
                  <p><strong>Vị trí:</strong> {selectedApp.positionName} ({selectedApp.departmentName})</p>
                  <p><strong>Nộp lúc:</strong> {dateTime(selectedApp.submittedAt)}</p>
                </div>

                <div className="apps-detail-section">
                  <h3>Bài giới thiệu động lực</h3>
                  <p className="apps-motivation">{selectedApp.motivation}</p>
                </div>

                <div className="apps-detail-section">
                  <h3>CV đính kèm</h3>
                  <CvPreview key={selectedApp.id} applicationId={selectedApp.id} fileName={selectedApp.cvFileName}/>
                </div>

                {selectedApp.assessment && <div className="apps-detail-section">
                  <h3>Đánh giá phỏng vấn</h3>
                  <Assessment key={selectedApp.id} value={selectedApp.assessment} />
                </div>}
                <div className="apps-detail-section">
                  <div className="field" style={{ marginBottom: '8px' }}>
                    <label htmlFor="drawer-internal-note">Ghi chú nội bộ</label>
                    <textarea
                      id="drawer-internal-note"
                      rows={3}
                      value={noteText}
                      disabled={actionBusy || data?.confirmed}
                      aria-invalid={Boolean(noteError)}
                      aria-describedby={noteError ? 'drawer-note-error' : undefined}
                      placeholder="Nhập nhận xét cho hồ sơ này…"
                      onChange={e => {
                        setNoteText(e.target.value);
                        setNoteDirty(e.target.value !== (selectedApp.internalNote || ''));
                        setNoteError('');
                      }}
                    />
                    {noteDirty && <small>Ghi chú sẽ được lưu khi bạn duyệt hoặc loại hồ sơ.</small>}
                    {noteError && <small className="invalid" id="drawer-note-error">{noteError}</small>}
                  </div>
                  <button
                    type="button"
                    className="button secondary small"
                    disabled={actionBusy || data?.confirmed}
                    onClick={() => updateScreening(selectedApp.id, { internalNote: noteText }, `Đã lưu ghi chú cho ${selectedApp.id}.`)}
                  >
                    Lưu ghi chú
                  </button>
                </div>

                <div className="actions">
                  <button
                    type="button"
                    className="button danger"
                    disabled={actionBusy || data?.confirmed || selectedApp.status === 'rejected'}
                    onClick={() => updateScreening(selectedApp.id, { status: 'rejected' }, `Đã loại hồ sơ ${selectedApp.id}.`)}
                  >
                    Loại hồ sơ
                  </button>
                  <button
                    type="button"
                    className="button primary"
                    disabled={actionBusy || data?.confirmed || selectedApp.status === 'shortlisted'}
                    onClick={() => updateScreening(selectedApp.id, { status: 'shortlisted' }, `Đã duyệt ${selectedApp.id} qua vòng CV.`)}
                  >
                    Cho qua vòng CV
                  </button>
                </div>
              </aside>
            )}
          </div>

          <Dialog open={Boolean(leaveDrawer)} onClose={() => setLeaveDrawer(null)} title="Bỏ ghi chú chưa lưu?">
            <div className="dialog-body">Ghi chú vừa sửa cho hồ sơ {selectedId} sẽ bị mất.</div>
            <div className="dialog-actions">
              <button type="button" className="button secondary" onClick={() => setLeaveDrawer(null)}>Tiếp tục sửa</button>
              <button type="button" className="button danger" onClick={() => {
                if (leaveDrawer.app) openDrawer(leaveDrawer.app, leaveDrawer.opener, true);
                else closeDrawer(true);
                setLeaveDrawer(null);
              }}>Bỏ thay đổi</button>
            </div>
          </Dialog>
          <section className="panel apps-footer-bar">
            <span>
              {stats.shortlisted > 0
                ? `Hiện có ${stats.shortlisted} hồ sơ đã qua vòng CV sẵn sàng xếp lịch phỏng vấn.`
                : 'Cần ít nhất 1 hồ sơ qua vòng CV để chuyển sang bước xếp lịch phỏng vấn.'}
            </span>
            <div className="actions">
              {stats.shortlisted > 0 ? (
                <Link className="button primary" to="/executive/schedule">
                  Tiếp tục xếp lịch phỏng vấn
                </Link>
              ) : (
                <button type="button" className="button primary" disabled>
                  Tiếp tục xếp lịch phỏng vấn
                </button>
              )}
            </div>
          </section>
        </>
      )}
    </>
  );
}
