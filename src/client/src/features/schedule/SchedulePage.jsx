// C8 Interview scheduling and C9 Approve & Confirm Schedule. Calls only docs/api/06-schedule.md.
// Owner: Nguyễn Thái Cường — 24127336.
import {useEffect,useRef,useState} from 'react';
import {Link} from 'react-router-dom';
import {useSession} from '../../shared/session.jsx';
import {Field,Notice,Page,Resource,dateTime} from '../../shared/ui.jsx';
import {DURATIONS,blockingApplications,rowsErrors,scheduleCsv,settingsErrors} from '../../../../shared/schedule.js';
import {Dialog,Select} from './controls.jsx';
import {SlotForm,slotTitle} from './SlotDialog.jsx';
import {
  STATE_LABELS,bodyRows,conflictLabel,countStates,entriesOf,evaluateWorking,placementFor,placementsOf,samePlacements,span
} from './planning.js';
import './schedule.css';

const PATH='/api/campaigns/current/schedule';
const STALE_DRAFT='Cấu hình phỏng vấn đã đổi. Hãy tạo lại lịch nháp.';
const formFrom=view=>({
  ...(view.schedule.settings||view.defaults),
  duration:view.defaults.duration
});
const dateText=value=>value?value.split('-').reverse().join('/'):'Chưa chọn';

function Stats({rows}) {
  const stats=countStates(rows);
  const cards=[['Tổng hồ sơ','neutral',stats.total],['Đề xuất','success',stats.proposed],['Chưa xếp','amber',stats.unassigned],['Xung đột','danger',stats.conflict]];
  return <div className="sch-stats" role="region" aria-label="Thống kê lịch phỏng vấn">
    {cards.map(([label,tone,value])=><div className="sch-stat" key={label}>
      <span className="sch-stat-label"><span className={'sch-dot '+tone} aria-hidden="true"/>{label}</span>
      <span className="sch-stat-value">{value}</span>
    </div>)}
  </div>;
}

function RowNotes({row,rows,errors}) {
  return <>
    {row.state==='unassigned' && <p className="sch-reason">{row.reason}</p>}
    {row.conflicts.length>0 && <ul className="sch-issues" aria-label="Trùng lịch">{row.conflicts.map(c=><li key={c.applicationId+c.kind}>{conflictLabel(c,rows)}</li>)}</ul>}
    {row.warnings.length>0 && <ul className="sch-warnings" aria-label="Cảnh báo">{row.warnings.map(w=><li key={w.kind}>{w.message}</li>)}</ul>}
    {errors && Object.entries(errors).map(([field,message])=><p className="invalid" key={field}>{message}</p>)}
    {row.state==='proposed' && !row.warnings.length && !errors && <span className="sch-muted">—</span>}
  </>;
}

function Workspace({initial}) {
  const {api,demoMinute}=useSession();
  const [view,setView]=useState(initial);
  const [placements,setPlacements]=useState(()=>placementsOf(initial.rows));
  const [form,setForm]=useState(()=>formFrom(initial));
  const [tried,setTried]=useState(false);
  const [formServer,setFormServer]=useState({});
  const [rowErrors,setRowErrors]=useState({});
  const [busy,setBusy]=useState('');
  const [message,setMessage]=useState({text:'',error:false});
  const [notReady,setNotReady]=useState(null);
  const [slot,setSlot]=useState(null);
  const [regenerate,setRegenerate]=useState(false);
  const [confirming,setConfirming]=useState(false);
  const opener=useRef(null);
  const generateButton=useRef(null);
  // Hoàn tác and Lưu thay đổi disable themselves on success; focus then moves to the save-bar status.
  const saveStatus=useRef(null);
  const [focusStatus,setFocusStatus]=useState(0);
  useEffect(()=>{if (focusStatus) saveStatus.current?.focus();},[focusStatus]);

  const settings=view.schedule.settings;
  const stale=view.schedule.needsRegeneration;
  const confirmed=view.confirmed;
  const dirty=!samePlacements(placements,placementsOf(view.rows));
  const rows=dirty?evaluateWorking(view,placements):view.rows;
  const blocking=blockingApplications(rows);
  const blockingIds=Object.keys(blocking);
  const formErrors={...(tried?settingsErrors(form,view.slots):{}),...formServer};

  function say(text,error=false){setMessage({text,error});}
  function load(next){setView(next);setPlacements(placementsOf(next.rows));setRowErrors({});setForm(formFrom(next));}
  async function refresh(){try{load(await api(PATH));}catch{/* the message already explains the failure */}}

  function changeForm(key,value){setForm(prev=>({...prev,[key]:value}));setFormServer({});}
  function submitGenerate(e) {
    e.preventDefault();
    if (busy||confirmed) return;
    setTried(true);setFormServer({});
    if (Object.keys(settingsErrors(form,view.slots)).length) {say('Kiểm tra các trường được đánh dấu.',true);return;}
    if (settings) {opener.current=generateButton.current;setRegenerate(true);return;}
    generate();
  }
  async function generate() {
    setRegenerate(false);setBusy('generate');say('');setNotReady(null);
    try {
      load(await api(PATH+'/generate',{method:'POST',body:form}));
      setTried(false);say('Đã tạo lịch nháp. Kiểm tra từng dòng trước khi xác nhận.');
    } catch (err) {
      say(err.message,true);
      if (err.status===400) setFormServer(err.fields||{});
      if (err.status===409) refresh();
    } finally {setBusy('');}
  }

  function openSlot(event,row,mode){opener.current=event.currentTarget;setSlot({row,mode,key:Date.now()});}
  function applySlot(applicationId,placement) {
    setPlacements(prev=>({...prev,[applicationId]:placement}));
    setRowErrors({});setNotReady(null);setSlot(null);
    say('Đã cập nhật bản nháp trên màn hình. Nhấn “Lưu thay đổi” để lưu.');
  }

  async function save() {
    if (busy||!dirty||confirmed||stale) return;
    const body={rows:bodyRows(view.rows,placements)};
    const local=rowsErrors(body,{entries:entriesOf(view.rows,placements),interviewers:view.interviewers,rooms:view.rooms,settings});
    if (Object.keys(local).length) {showRowErrors(local,body.rows);say('Một số dòng chưa hợp lệ.',true);return;}
    setBusy('save');say('');setNotReady(null);
    try {
      load(await api(PATH,{method:'PUT',body}));
      say('Đã lưu bản nháp.');
      setFocusStatus(n=>n+1);
    } catch (err) {
      say(err.message,true);
      if (err.status===400) showRowErrors(err.fields||{},body.rows);
      if (err.status===409) refresh();
    } finally {setBusy('');}
  }
  function showRowErrors(fields,sent) {
    const map={};
    for (const [key,text] of Object.entries(fields)) {
      const match=/^rows\.(\d+)\.(\w+)$/.exec(key);
      const id=match?sent[Number(match[1])]?.applicationId:null;
      if (id) (map[id]??={})[match[2]]=text;
    }
    setRowErrors(map);
  }
  function discard(){setPlacements(placementsOf(view.rows));setRowErrors({});say('Đã hoàn tác các thay đổi chưa lưu.');setFocusStatus(n=>n+1);}

  async function confirm() {
    if (busy||!canConfirm) return;
    setConfirming(false);
    setBusy('confirm');say('');setNotReady(null);
    try {
      load(await api(PATH+'/confirm',{method:'POST',body:{}}));
      say('Đã phê duyệt và xác nhận lịch phỏng vấn.');
    } catch (err) {
      say(err.message,true);
      if (err.status===409 && Object.keys(err.fields||{}).length) setNotReady(err.fields);
      // The stored draft may have changed behind the page: show the server's rows. Confirm only runs
      // with no unsaved edits, and load() keeps the notReady list and the message.
      if (err.status===409) refresh();
    } finally {setBusy('');}
  }

  function exportCsv() {
    const url=URL.createObjectURL(new Blob([scheduleCsv(rows,{confirmed})],{type:'text/csv;charset=utf-8'}));
    const link=document.createElement('a');
    link.href=url;link.download='clubflow-lich-phong-van.csv';
    document.body.appendChild(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
    say('Đã xuất bảng lịch ra tệp CSV.');
  }

  const awaiting=view.review.awaitingReview;
  const closed=view.review.applicationsClosed || Boolean(demoMinute && view.review.closesAt && demoMinute>view.review.closesAt);
  const confirmBlock=confirmed?'Lịch đã được xác nhận.'
    :stale?STALE_DRAFT
    :!settings?'Hãy tạo lịch nháp trước.'
    :!rows.length?'Chưa có hồ sơ nào qua vòng CV.'
    :dirty?'Lưu thay đổi trước khi xác nhận.'
    :blockingIds.length?'Còn '+blockingIds.length+' hồ sơ có lịch chưa hợp lệ: '+blockingIds.join(', ')+'.'
    :!closed?'Chỉ xác nhận lịch sau khi đợt tuyển đóng nhận hồ sơ.'
    :awaiting.length?'Còn hồ sơ chưa duyệt: '+awaiting.join(', ')+'.':'';
  const canConfirm=!confirmBlock;
  const perInterviewer=view.interviewers.map(iv=>({iv,count:rows.filter(row=>row.startsAt&&row.interviewerId===iv.id).length}));
  const slotRow=slot&&rows.find(row=>row.applicationId===slot.row.applicationId);

  return <>
    <div className="sch-header">
      <p className="sch-subtitle">Tạo lịch nháp cho các hồ sơ đã qua vòng CV, xử lý trùng lịch rồi phê duyệt.</p>
      <div className="actions">
        {confirmed&&<span className="sch-pill confirmed">Đã xác nhận</span>}
        <button type="button" className="button secondary" onClick={exportCsv} disabled={!rows.length||stale}>Xuất CSV</button>
        <Link className="button secondary" to="/executive/applications">Về duyệt hồ sơ</Link>
      </div>
    </div>
    {confirmed && <Notice>Lịch phỏng vấn đã được xác nhận lúc {dateTime(view.schedule.confirmedAt)}. Lịch và cấu hình đợt tuyển chỉ còn xem, không thể sửa hoặc tạo lại.</Notice>}
    {stale && <Notice>{STALE_DRAFT}</Notice>}

    <section className="panel" aria-labelledby="sch-generate-title">
      <h2 id="sch-generate-title">Tạo lịch nháp</h2>
      <form noValidate onSubmit={submitGenerate}>
        <fieldset className="form-fields" disabled={confirmed||Boolean(busy)}>
          <div className="sch-form-grid">
            <Field label="Ngày phỏng vấn" type="date" value={form.date??''} error={formErrors.date} onChange={e=>changeForm('date',e.target.value)}/>
            <Field label="Bắt đầu" type="time" value={form.windowStart??''} error={formErrors.windowStart} onChange={e=>changeForm('windowStart',e.target.value)}/>
            <Field label="Kết thúc" type="time" value={form.windowEnd??''} error={formErrors.windowEnd} onChange={e=>changeForm('windowEnd',e.target.value)}/>
            <Select label="Thời lượng mỗi buổi" value={String(form.duration??'')} error={formErrors.duration}
              onChange={value=>changeForm('duration',Number(value))} options={DURATIONS.map(n=>({value:String(n),label:n+' phút'}))}/>
          </div>
          <button ref={generateButton} className="button primary">{busy==='generate'?'Đang tạo…':settings?'Tạo lại lịch nháp':'Tạo lịch nháp'}</button>
        </fieldset>
      </form>
    </section>

    {!stale && <Stats rows={rows}/>}

    <section className="panel" aria-labelledby="sch-table-title">
      <div className="sch-table-head">
        <h2 id="sch-table-title">Bảng lịch phỏng vấn</h2>
        {settings && <p className="sch-muted">{dateText(settings.date)} · {settings.windowStart}–{settings.windowEnd} · {settings.duration} phút</p>}
      </div>
      {!rows.length ? <p className="sch-empty">Chưa có hồ sơ nào qua vòng CV để xếp lịch.</p> :
      <div className="sch-table-wrap"><table className="sch-table">
        <caption className="sr-only">Lịch phỏng vấn theo hồ sơ</caption>
        <thead><tr><th scope="col">Hồ sơ</th><th scope="col">Thời gian</th><th scope="col">Phòng</th><th scope="col">Người phỏng vấn</th><th scope="col">Trạng thái</th><th scope="col">Ghi chú</th>{!confirmed&&<th scope="col">Thao tác</th>}</tr></thead>
        <tbody>{rows.map(row=>{
          const mode=row.state==='conflict'?'resolve':row.state==='unassigned'?'assign':'edit';
          const label=mode==='resolve'?'Giải quyết':mode==='assign'?'+ Gán giờ':'Sửa';
          return <tr key={row.applicationId} className={'is-'+row.state}>
            <td data-label="Hồ sơ"><div><strong>{row.applicationId} · {row.studentName}</strong><small>{row.positionName}</small></div></td>
            <td data-label="Thời gian">{span(row)}</td>
            <td data-label="Phòng">{row.roomName||'—'}</td>
            <td data-label="Người phỏng vấn">{row.interviewerName||'—'}</td>
            <td data-label="Trạng thái">{stale
              ? <span className="sch-pill unassigned">Cần xếp lại</span>
              : <span className={'sch-pill '+(confirmed&&row.state==='proposed'?'confirmed':row.state)}>{confirmed&&row.state==='proposed'?'Đã xác nhận':STATE_LABELS[row.state]}</span>}
            </td>
            <td data-label="Ghi chú"><div>{stale
              ? <p className="sch-reason">{row.roomId && !row.roomName ? 'Phòng đã bị gỡ khỏi cấu hình.' : 'Cấu hình đã thay đổi. Hãy tạo lại lịch.'}</p>
              : <RowNotes row={row} rows={rows} errors={rowErrors[row.applicationId]}/>}</div></td>
            {!confirmed&&<td data-label="Thao tác"><button type="button" className="button secondary small" disabled={!settings||Boolean(busy)||stale}
              aria-label={label+' '+row.applicationId} onClick={e=>openSlot(e,row,mode)}>{label}</button></td>}
          </tr>;
        })}</tbody>
      </table></div>}
      {!confirmed && rows.length>0 && <div className="sch-save-bar">
        <p className="sch-muted sch-save-status" role="status" tabIndex={-1} ref={saveStatus}>{dirty?'Có thay đổi chưa lưu.':settings?'Bản nháp đã lưu'+(view.schedule.savedAt?' lúc '+dateTime(view.schedule.savedAt):'')+'.':'Chưa có lịch nháp.'}</p>
        <div className="actions">
          <button type="button" className="button secondary" onClick={discard} disabled={!dirty||Boolean(busy)}>Hoàn tác</button>
          <button type="button" className="button primary" onClick={save} disabled={!dirty||Boolean(busy)||stale}>{busy==='save'?'Đang lưu…':'Lưu thay đổi'}</button>
        </div>
      </div>}
    </section>

    <Notice error={message.error}>{message.text}</Notice>

    <section className="panel sch-confirm" aria-labelledby="sch-confirm-title">
      <h2 id="sch-confirm-title">Phê duyệt &amp; xác nhận lịch</h2>
      <dl className="sch-summary">
        <div><dt>Ngày</dt><dd>{settings?dateText(settings.date):'Chưa tạo lịch nháp'}</dd></div>
        <div><dt>Khung giờ</dt><dd>{settings?settings.windowStart+'–'+settings.windowEnd:'—'}</dd></div>
        <div><dt>Thời lượng</dt><dd>{settings?settings.duration+' phút':'—'}</dd></div>
        <div><dt>Phòng</dt><dd>{view.rooms.length?view.rooms.map(room=>room.name).join(', '):'Chưa chọn phòng'}</dd></div>
        <div><dt>Số buổi theo người phỏng vấn</dt><dd>{perInterviewer.length?<ul>{perInterviewer.map(({iv,count})=><li key={iv.id}>{iv.name}: {count}</li>)}</ul>:'Chưa phân công'}</dd></div>
        <div><dt>Trạng thái</dt><dd>{stale ? 'Cần tạo lại lịch' : (()=>{const s=countStates(rows);return s.proposed+' đề xuất · '+s.unassigned+' chưa xếp · '+s.conflict+' xung đột';})()}</dd></div>
      </dl>
      {!confirmed && blockingIds.length>0 && <div className="sch-blocking">
        <h3>Hồ sơ cần xử lý trước khi xác nhận</h3>
        <ul>{blockingIds.map(id=><li key={id}><strong>{id}</strong>: {blocking[id]}</li>)}</ul>
      </div>}
      {notReady && <div className="sch-blocking" role="alert">
        <h3>Máy chủ từ chối xác nhận</h3>
        <ul>{Object.entries(notReady).map(([id,text])=><li key={id}><strong>{id}</strong>: {text}</li>)}</ul>
      </div>}
      {!confirmed && <div className="sch-review">
        <h3>Điều kiện về hồ sơ trước khi xác nhận</h3>
        <ul>
          <li>{awaiting.length?awaiting.length+' hồ sơ chưa duyệt CV: '+awaiting.join(', ')+'.':'Mọi hồ sơ đã được duyệt CV.'}</li>
          <li>{closed?'Đợt tuyển đã đóng nhận hồ sơ.':'Đợt tuyển vẫn đang nhận hồ sơ'+(view.review.closesAt?' đến '+dateTime(view.review.closesAt):'')+'.'}</li>
        </ul>
      </div>}
      {!confirmed && <div className="actions">
        <button type="button" className="button primary" onClick={event=>{opener.current=event.currentTarget;setConfirming(true);}} disabled={!canConfirm||Boolean(busy)}
          aria-describedby={confirmBlock?'sch-confirm-why':undefined}>{busy==='confirm'?'Đang xác nhận…':'Phê duyệt & xác nhận lịch'}</button>
        {confirmBlock && <p className="sch-muted" id="sch-confirm-why">{confirmBlock}</p>}
      </div>}
    </section>

    <Dialog open={confirming} onClose={()=>setConfirming(false)} returnFocus={opener} title="Xác nhận lịch phỏng vấn?">
      <div className="dialog-body">
        <p><strong>{rows.length} buổi phỏng vấn · {dateText(settings?.date)}</strong></p>
        <p>{settings?.windowStart} – {settings?.windowEnd} · {settings?.duration} phút mỗi buổi</p>
        <p>Ứng viên và người phỏng vấn sẽ thấy lịch của mình. Cấu hình đợt tuyển, duyệt hồ sơ và lịch phỏng vấn sẽ bị khóa.</p>
        <p className="apps-warning">Thao tác này không thể hoàn tác.</p>
      </div>
      <div className="dialog-actions">
        <button type="button" className="button secondary" onClick={()=>setConfirming(false)}>Hủy</button>
        <button type="button" className="button primary" disabled={!canConfirm||Boolean(busy)} onClick={confirm}>Xác nhận và khóa lịch</button>
      </div>
    </Dialog>
    <Dialog open={Boolean(slot)} onClose={()=>setSlot(null)} returnFocus={opener} title={slot?slotTitle(slot.mode):''}>
      {slot&&slotRow&&<SlotForm key={slot.key} view={view} placements={placements} row={slotRow} mode={slot.mode}
        errors={rowErrors[slotRow.applicationId]}
        onApply={choice=>applySlot(slotRow.applicationId,placementFor(view,choice))}
        onUnassign={()=>applySlot(slotRow.applicationId,null)} onCancel={()=>setSlot(null)}/>}
    </Dialog>
    <Dialog open={regenerate} onClose={()=>setRegenerate(false)} returnFocus={opener} title="Tạo lại lịch nháp?">
      <div className="dialog-body"><p>Lịch nháp hiện tại sẽ được thay bằng lịch mới tạo từ khung giờ đã chọn.{dirty?' Các thay đổi chưa lưu cũng sẽ mất.':''}</p></div>
      <div className="dialog-actions">
        <button type="button" className="button secondary" onClick={()=>setRegenerate(false)}>Hủy</button>
        <button type="button" className="button primary" onClick={generate}>Tạo lại lịch nháp</button>
      </div>
    </Dialog>
  </>;
}

export function SchedulePage() {
  return <Page title="Xếp lịch phỏng vấn"><Resource path={PATH}>{data=><Workspace initial={data}/>}</Resource></Page>;
}
