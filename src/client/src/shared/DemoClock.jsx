import {useEffect, useRef, useState} from 'react';
import {Dialog} from './Dialog.jsx';
import {Field, Notice, dateTime} from './ui.jsx';
import {useSession} from './session.jsx';

// The API uses local calendar minutes. UTC arithmetic avoids a browser's time zone or DST.
function nextMinute(value) {
  if (!value) return '';
  const instant = new Date(value + ':00Z');
  instant.setUTCMinutes(instant.getUTCMinutes() + 1);
  return instant.toISOString().slice(0, 16);
}

export function DemoClock() {
  const {api, demoMinute, advanceClock} = useSession();
  const opener = useRef(null);
  const [open, setOpen] = useState(false);
  const [times, setTimes] = useState(null);
  const [value, setValue] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    api('/api/campaigns/current/schedule', {signal:controller.signal}).then(view => {
      if (controller.signal.aborted) return;
      const ends = view.rows.map(row => row.endsAt).filter(Boolean);
      setTimes({
        closed: view.review.applicationsClosed,
        deadline: nextMinute(view.review.closesAt),
        finished: view.confirmed && ends.length ? nextMinute(ends.sort().at(-1)) : ''
      });
    }).catch(err => {
      if (!controller.signal.aborted) setLoadError(err.message);
    });
    return () => controller.abort();
  }, [api, open]);

  function choose(next) {
    setValue(next);
    setError('');
  }

  async function apply(event) {
    event.preventDefault();
    if (busy || !value) return;
    setBusy(true);
    setError('');
    try {
      await advanceClock(value);
      setOpen(false);
    } catch (err) {
      setError(err.fields?.now || err.message);
    } finally {
      setBusy(false);
    }
  }

  return <>
    <button ref={opener} className="demo-clock" type="button" aria-haspopup="dialog"
      aria-label="Đồng hồ demo" onClick={() => {
        setTimes(null);
        setLoadError('');
        choose(demoMinute || '');
        setOpen(true);
      }}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9"/><path d="M12 6.5V12l3.5 2"/>
      </svg>
      Đồng hồ demo
      {demoMinute && <small role="status">{dateTime(demoMinute)}</small>}
    </button>
    <Dialog open={open} busy={busy} onClose={() => setOpen(false)} returnFocus={opener} title="Đồng hồ demo">
      <form onSubmit={apply}>
        <div className="dialog-body">
          <p>Thời gian dùng chung cho tất cả vai trò. Sau khi áp dụng, bạn chỉ có thể tiến tới, không thể quay lại.</p>
          {demoMinute && <p>Lần đặt gần nhất ở cửa sổ này · <strong>{dateTime(demoMinute)}</strong></p>}
          <div className="demo-presets">
            <button type="button" aria-label="Sau hạn nộp" aria-pressed={value === times?.deadline && Boolean(value)}
              disabled={busy || !times?.deadline || times.closed}
              onClick={() => choose(times.deadline)}>
              Sau hạn nộp
              <small>{times?.closed ? 'Đã đóng nhận hồ sơ' : times?.deadline ? dateTime(times.deadline) : 'Chờ hạn nộp'}</small>
            </button>
            <button type="button" aria-label="Sau phỏng vấn" aria-pressed={value === times?.finished && Boolean(value)}
              disabled={busy || !times?.finished}
              onClick={() => choose(times.finished)}>
              Sau phỏng vấn
              <small>{times?.finished ? dateTime(times.finished) : 'Cần xác nhận lịch'}</small>
            </button>
          </div>
          <Notice error>{loadError}</Notice>
          <Field type="datetime-local" label="Thời gian mới (giờ Việt Nam)" value={value} required
            onChange={event => choose(event.target.value)} disabled={busy} error={error}/>
          {value && <p>Thời gian sẽ áp dụng · <strong>{dateTime(value)}</strong></p>}
          <small className="demo-hint">Mốc nhanh cách thời điểm kết thúc một phút. Tải lại cửa sổ của các vai trò khác để xem cập nhật.</small>
        </div>
        <div className="dialog-actions">
          <button className="button secondary" type="button" disabled={busy} onClick={() => setOpen(false)}>Hủy</button>
          <button className="button primary" type="submit" disabled={busy || !value}>
            {busy ? 'Đang cập nhật…' : 'Áp dụng thời gian'}
          </button>
        </div>
      </form>
    </Dialog>
  </>;
}
