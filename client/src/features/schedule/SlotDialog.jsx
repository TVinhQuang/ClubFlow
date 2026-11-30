// Edit / Resolve / + Assign Slot dialog (C8). Owner: Nguyễn Thái Cường — 24127336.
import {useState} from 'react';
import {startTimes} from '../../../../shared/schedule.js';
import {Select} from './controls.jsx';
import {STATE_LABELS,conflictLabel,previewRows,qualifiedFor,span,suggest} from './planning.js';

const TITLES={edit:'Sửa lịch phỏng vấn',resolve:'Giải quyết xung đột',assign:'Gán giờ phỏng vấn'};

function initialChoice(view,placements,row,mode) {
  const current=placements[row.applicationId];
  const suggestion=mode==='edit'?null:suggest(view,placements,row);
  if (suggestion) return {choice:suggestion,suggested:true};
  if (current) return {choice:{startsAt:current.startsAt,interviewerId:current.interviewerId,roomId:current.roomId},suggested:false};
  return {choice:{startsAt:startTimes(view.schedule.settings)[0]||'',interviewerId:qualifiedFor(view,row.positionId)[0]?.id||'',roomId:view.rooms[0]?.id||''},suggested:false};
}

export function SlotForm({view,placements,row,mode,errors,onApply,onUnassign,onCancel}) {
  const [start]=useState(()=>initialChoice(view,placements,row,errors?'edit':mode));
  const [choice,setChoice]=useState(start.choice);
  const [fieldErrors,setFieldErrors]=useState(errors||{});
  const times=startTimes(view.schedule.settings);
  const interviewers=qualifiedFor(view,row.positionId);
  const complete=Boolean(choice.startsAt&&choice.interviewerId&&choice.roomId);
  const rowsAfter=complete?previewRows(view,placements,row.applicationId,choice):[];
  const result=rowsAfter.find(r=>r.applicationId===row.applicationId)||null;
  const placed=Boolean(placements[row.applicationId]);
  const set=key=>value=>{
    setChoice(prev=>({...prev,[key]:value}));
    setFieldErrors(prev=>({...prev,[key]:undefined}));
  };
  function apply(e) {e.preventDefault(); if (complete) onApply(choice);}
  return <form onSubmit={apply} noValidate>
    <div className="dialog-body">
      <p><strong>{row.applicationId} · {row.studentName}</strong><br/>{row.positionName}</p>
      {mode!=='edit' && <p className="sch-hint" role="status">{start.suggested?'Đã điền sẵn tổ hợp giờ, người phỏng vấn và phòng còn trống.':'Không còn tổ hợp trống phù hợp. Hãy chọn và xem trước kết quả.'}</p>}
      <Select label="Giờ bắt đầu" value={choice.startsAt} error={fieldErrors.startsAt} onChange={set('startsAt')}
        options={times.map(t=>({value:t,label:t.slice(11)}))}/>
      <Select label="Người phỏng vấn" value={choice.interviewerId} onChange={set('interviewerId')}
        error={fieldErrors.interviewerId || (!interviewers.length?'Chưa có người phỏng vấn được phân công cho vị trí này.':undefined)}
        options={interviewers.length?interviewers.map(iv=>({value:iv.id,label:iv.name})):[{value:'',label:'Không có lựa chọn'}]}/>
      <Select label="Phòng" value={choice.roomId} error={fieldErrors.roomId} onChange={set('roomId')}
        options={view.rooms.map(room=>({value:room.id,label:room.name}))}/>
      {result && <section className="sch-preview" aria-live="polite" aria-labelledby="sch-preview-title">
        <h3 id="sch-preview-title">Kết quả sau khi áp dụng</h3>
        <p><span className={'sch-pill '+result.state}>{STATE_LABELS[result.state]}</span> {span(result)}</p>
        {result.conflicts.length>0 && <ul className="sch-issues">{result.conflicts.map(c=><li key={c.applicationId+c.kind}>{conflictLabel(c,rowsAfter)}</li>)}</ul>}
        {result.warnings.length>0 && <ul className="sch-warnings">{result.warnings.map(w=><li key={w.kind}>{w.message}</li>)}</ul>}
        {!result.conflicts.length && !result.warnings.length && <p className="sch-hint">Không trùng lịch và nằm trong khung giờ rảnh.</p>}
      </section>}
    </div>
    <div className="dialog-actions">
      {placed && <button type="button" className="button danger" onClick={onUnassign}>Bỏ xếp lịch</button>}
      <button type="button" className="button secondary" onClick={onCancel}>Hủy</button>
      <button type="submit" className="button primary" disabled={!complete}>Áp dụng</button>
    </div>
  </form>;
}

export const slotTitle=mode=>TITLES[mode];
