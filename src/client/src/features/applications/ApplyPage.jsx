import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { applicationErrors, countWords, MAX_MOTIVATION_WORDS } from '../../../../shared/validation.js';
import { useSession } from '../../shared/session.jsx';
import { dateTime, Field, Notice, Page, Resource } from '../../shared/ui.jsx';
import './applications.css';

function ApplyForm({ campaign, slots, existingApplications }) {
  const { user, api } = useSession();
  const [searchParams, setSearchParams] = useSearchParams();
  const positions = (campaign?.departments || []).flatMap(d =>
    (d.positions || []).map(p => ({ ...p, departmentName: d.name }))
  );

  const requestedPos = searchParams.get('position') || '';
  const initialPos = positions.some(p => p.id === requestedPos)
    ? requestedPos
    : (positions[0]?.id || '');

  const [form, setForm] = useState({
    positionId: initialPos,
    studentName: user?.name || '',
    studentId: '',
    email: user?.email || '',
    year: 'Năm 2',
    major: '',
    motivation: '',
    slotIds: slots[0]?.id ? [slots[0].id] : []
  });
  const [cvFile, setCvFile] = useState(null);
  const [tried, setTried] = useState(false);
  const [serverErrors, setServerErrors] = useState({});
  const [message, setMessage] = useState('');
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState([]);
  const [mine, setMine] = useState(existingApplications);

  if (!campaign || !positions.length) {
    return (
      <section className="panel">
        <p>{campaign ? 'Chưa có vị trí tuyển trong đợt này.' : 'Hiện chưa có đợt tuyển nào được công bố.'}</p>
        <div className="actions">
          <Link className="button secondary" to="/">Xem trang đợt tuyển</Link>
        </div>
      </section>
    );
  }

  const existing = mine.find(a => a.positionId === form.positionId);
  const createdApplication = created.find(a => a.positionId === form.positionId);
  const activeApplication = createdApplication ?? existing;

  const clientErrors = tried ? applicationErrors(form, { positions, slots, file: cvFile }) : {};
  const errors = { ...clientErrors, ...serverErrors };
  const wordCount = countWords(form.motivation);

  function updateField(key, value) {
    setForm(prev => ({ ...prev, [key]: value }));
    setServerErrors(prev => {
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
    setMessage('');
  }

  function toggleSlot(slotId) {
    const next = form.slotIds.includes(slotId)
      ? form.slotIds.filter(id => id !== slotId)
      : [...form.slotIds, slotId];
    updateField('slotIds', next);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (busy) return;
    setTried(true);
    setServerErrors({});
    setMessage('');

    const validation = applicationErrors(form, { positions, slots, file: cvFile });
    if (Object.keys(validation).length) {
      setFailed(true);
      setMessage('Kiểm tra các trường được đánh dấu trước khi gửi hồ sơ.');
      return;
    }

    const body = new FormData();
    body.set('positionId', form.positionId);
    body.set('studentName', form.studentName.trim());
    body.set('studentId', form.studentId.trim());
    body.set('email', form.email.trim());
    body.set('year', form.year.trim());
    body.set('major', form.major.trim());
    body.set('motivation', form.motivation.trim());
    body.set('slotIds', JSON.stringify(form.slotIds));
    body.set('cv', cvFile);

    setBusy(true);
    try {
      const res = await api('/api/applications', { method: 'POST', body });
      setCreated(prev => [...prev, res.application]);
      setFailed(false);
      setMessage('Đã gửi hồ sơ ứng tuyển thành công.');
    } catch (err) {
      if (err.status === 409 && err.code === 'DUPLICATE') {
        try {
          const { applications } = await api('/api/applications/mine');
          if (applications.some(app => app.positionId === form.positionId)) {
            setMine(applications);
            setFailed(false);
            return;
          }
        } catch (refreshError) {
          setFailed(true);
          setMessage(refreshError.message || 'Chưa thể mở hồ sơ đã nộp. Hãy tải lại trang.');
          return;
        }
      }
      setFailed(true);
      setMessage(err.message || 'Không thể gửi hồ sơ. Vui lòng thử lại.');
      setServerErrors(err.fields || {});
    } finally {
      setBusy(false);
    }
  }

  const selectedPosition = positions.find(p => p.id === form.positionId);

  return (
    <>
      <section className="panel">
        <h2>{campaign.name}</h2>
        <p className="apps-subtitle">
          {campaign.club} · Thời gian nhận đơn: {dateTime(campaign.opensAt)} – {dateTime(campaign.closesAt)}
        </p>
        <div className="field" style={{ marginTop: '16px', marginBottom: 0 }}>
          <label htmlFor="apply-position">Vị trí ứng tuyển</label>
          <select
            id="apply-position"
            disabled={busy}
            value={form.positionId}
            aria-invalid={Boolean(errors.positionId)}
            aria-describedby={errors.positionId ? 'apply-position-error' : undefined}
            onChange={e => {
              const posId = e.target.value;
              updateField('positionId', posId);
              setSearchParams({ position: posId }, { replace: true });
            }}
          >
            {positions.map(p => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.departmentName})
              </option>
            ))}
          </select>
          {errors.positionId && <small className="invalid" id="apply-position-error">{errors.positionId}</small>}
        </div>
      </section>

      {activeApplication ? (
        <section className="panel" aria-live="polite">
          <Notice>
            {createdApplication
              ? `Hồ sơ ${activeApplication.id} cho vị trí ${activeApplication.positionName} đã được ghi nhận.`
              : `Bạn đã nộp hồ sơ ${activeApplication.id} cho vị trí ${activeApplication.positionName}. Hệ thống mở lại hồ sơ hiện có của bạn.`}
          </Notice>
          <h2>Thông tin hồ sơ đã nộp</h2>
          <p><strong>Mã hồ sơ:</strong> {activeApplication.id}</p>
          <p><strong>Ứng viên:</strong> {activeApplication.studentName} ({activeApplication.studentId})</p>
          <p><strong>Ngành / Năm học:</strong> {activeApplication.major} · {activeApplication.year}</p>
          <p><strong>Tệp CV:</strong> {activeApplication.cvFileName}</p>
          <p><strong>Động lực:</strong> {activeApplication.motivation}</p>
          <div className="actions">
            <Link className="button primary" to={'/applicant/applications/' + activeApplication.id}>
              Xem chi tiết hồ sơ {activeApplication.id}
            </Link>
            <Link className="button secondary" to="/applicant/applications">
              Đến Hồ sơ của tôi
            </Link>
          </div>
        </section>
      ) : (
        <form className="panel" noValidate onSubmit={handleSubmit}>
          <h2>Thông tin ứng tuyển — {selectedPosition?.name || 'Vị trí mới'}</h2>
          <p className="apps-subtitle" style={{ marginBottom: '16px' }}>
            {campaign.instructions}
          </p>

          <div className="two-col">
            <Field
              label="Họ và tên"
              value={form.studentName}
              error={errors.studentName}
              onChange={e => updateField('studentName', e.target.value)}
            />
            <Field
              label="Mã số sinh viên"
              value={form.studentId}
              placeholder="Ví dụ: 24127540"
              error={errors.studentId}
              onChange={e => updateField('studentId', e.target.value)}
            />
            <Field
              label="Email liên hệ"
              type="email"
              value={form.email}
              placeholder="sinhvien@student.hcmus.edu.vn"
              error={errors.email}
              onChange={e => updateField('email', e.target.value)}
            />
            <div className="field">
              <label htmlFor="apply-year">Năm học</label>
              <select
                id="apply-year"
                value={form.year}
                aria-invalid={Boolean(errors.year)}
                aria-describedby={errors.year ? 'apply-year-error' : undefined}
                onChange={e => updateField('year', e.target.value)}
              >
                {['Năm 1', 'Năm 2', 'Năm 3', 'Năm 4'].map(y => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
              {errors.year && <small className="invalid" id="apply-year-error">{errors.year}</small>}
            </div>
          </div>

          <Field
            label="Ngành học"
            value={form.major}
            placeholder="Ví dụ: Kỹ thuật phần mềm"
            error={errors.major}
            onChange={e => updateField('major', e.target.value)}
          />

          <div className="field">
            <label htmlFor="apply-motivation">Bài giới thiệu động lực (tối đa {MAX_MOTIVATION_WORDS} từ)</label>
            <textarea
              id="apply-motivation"
              rows={4}
              value={form.motivation}
              placeholder="Chia sẻ lý do bạn muốn đồng hành cùng ban và câu lạc bộ…"
              aria-invalid={Boolean(errors.motivation)}
              aria-describedby={errors.motivation ? 'motivation-error' : 'motivation-count'}
              onChange={e => updateField('motivation', e.target.value)}
            />
            <div id="motivation-count" className={'apps-word-count' + (wordCount > MAX_MOTIVATION_WORDS ? ' over' : '')}>
              {wordCount} / {MAX_MOTIVATION_WORDS} từ
            </div>
            {errors.motivation && <small className="invalid" id="motivation-error">{errors.motivation}</small>}
          </div>

          <fieldset aria-describedby={errors.slotIds ? 'slots-error' : undefined}>
            <legend>Khung giờ bạn có thể phỏng vấn</legend>
            {!slots.length ? (
              <p>Câu lạc bộ chưa mở khung giờ phỏng vấn.</p>
            ) : (
              slots.map(s => (
                <label className="check" key={s.id}>
                  <input
                    type="checkbox"
                    checked={form.slotIds.includes(s.id)}
                    onChange={() => toggleSlot(s.id)}
                  />
                  <span>{dateTime(s.startsAt)} – {s.endsAt.slice(11, 16)}</span>
                </label>
              ))
            )}
            {errors.slotIds && <small className="invalid" id="slots-error">{errors.slotIds}</small>}
          </fieldset>

          <div className="field">
            <label htmlFor="apply-cv">Tải lên CV định dạng PDF (tối đa 5 MB)</label>
            <input
              id="apply-cv"
              type="file"
              accept=".pdf,application/pdf"
              aria-invalid={Boolean(errors.cv)}
              aria-describedby={errors.cv ? 'cv-error' : undefined}
              onChange={e => {
                setCvFile(e.target.files?.[0] || null);
                setServerErrors(prev => ({ ...prev, cv: undefined }));
              }}
            />
            {cvFile && <small>Đã chọn: {cvFile.name} ({Math.max(1, Math.round(cvFile.size / 1024))} KB)</small>}
            {errors.cv && <small className="invalid" id="cv-error">{errors.cv}</small>}
          </div>

          <Notice error={failed}>{message}</Notice>

          <div className="actions">
            <button className="button primary" type="submit" disabled={busy}>
              {busy ? 'Đang gửi hồ sơ…' : 'Nộp hồ sơ ứng tuyển'}
            </button>
            <Link className="button secondary" to="/applicant/applications">Hồ sơ của tôi</Link>
          </div>
        </form>
      )}
    </>
  );
}

export function ApplyPage() {
  return (
    <Page title="Nộp hồ sơ ứng tuyển">
      <Resource path="/api/campaigns/current">
        {campaignData => (
          <Resource path="/api/applications/mine">
            {mineData => (
              <ApplyForm
                campaign={campaignData.campaign}
                slots={campaignData.slots || []}
                existingApplications={mineData.applications || []}
              />
            )}
          </Resource>
        )}
      </Resource>
    </Page>
  );
}
