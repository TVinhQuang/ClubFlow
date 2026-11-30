import {useState} from 'react';
import {setupErrors} from '../../../shared/validation.js';
import {useSession} from '../shared/session.jsx';
import {Notice,Page,Resource} from '../shared/ui.jsx';
const path='/api/campaigns/current/interview-setup';
const toggle=(list,id)=>list.includes(id)?list.filter(x=>x!==id):[...list,id];
function Checks({label,items,selected,onChange,error,groupId}) {
  return <fieldset aria-describedby={error?groupId:undefined}><legend>{label}</legend>
    {!items.length && <p>Chưa có lựa chọn.</p>}
    {items.map(item=><label className="check" key={item.id}><input type="checkbox" checked={selected.includes(item.id)} aria-invalid={Boolean(error)} aria-describedby={error?groupId:undefined}
      onChange={()=>onChange(toggle(selected,item.id))}/>{item.name}</label>)}
    {error && <small className="invalid" id={groupId}>{error}</small>}</fieldset>;
}
function SetupForm({initial}) {
  const {api}=useSession();
  const [data,setData]=useState(initial),[form,setForm]=useState(initial.settings);
  const [busy,setBusy]=useState(false),[tried,tryForm]=useState(false),[server,setServer]=useState({});
  const [message,setMessage]=useState(''),[failed,setFailed]=useState(false);
  const errors={...(tried?setupErrors(form,data):{}),...server};
  function change(next){setForm(next);setServer({});setMessage('');}
  function changeRow(index,values){change({...form,assignments:form.assignments.map((row,i)=>i===index?{...row,...values}:row)});}
  async function save(e){
    e.preventDefault();if(busy || data.confirmed)return;
    tryForm(true);setMessage('');setServer({});
    if(Object.keys(setupErrors(form,data)).length){setFailed(true);setMessage('Kiểm tra các lựa chọn được đánh dấu.');return;}
    setBusy(true);
    try{const result=await api(path,{method:'PUT',body:form});setData(result);setForm(result.settings);setFailed(false);setMessage('Đã lưu cấu hình phỏng vấn.');}
    catch(err){setMessage(err.message);setFailed(true);setServer(err.fields||{});if(err.status===409)setData({...data,confirmed:true});}
    finally{setBusy(false);}
  }
  return <form noValidate onSubmit={save}><Notice>{data.confirmed?'Lịch đã xác nhận. Cấu hình hiện chỉ đọc.':''}</Notice>
    <fieldset disabled={busy||data.confirmed} className="form-fields"><section className="panel"><h2>Khung giờ và phòng</h2>
    <div className="field"><label htmlFor="duration">Thời lượng mỗi buổi</label><select id="duration" value={form.duration}
      aria-invalid={Boolean(errors.duration)} aria-describedby={errors.duration?'duration-error':undefined}
      onChange={e=>change({...form,duration:Number(e.target.value)})}>
    {[15,20,30].map(n=><option value={n} key={n}>{n} phút</option>)}</select>
    {errors.duration && <small className="invalid" id="duration-error">{errors.duration}</small>}</div>
    <Checks label="Phòng có thể sử dụng" groupId="rooms-error" items={data.rooms} selected={form.roomIds} error={errors.roomIds} onChange={roomIds=>change({...form,roomIds})}/></section>
    <section className="panel" aria-labelledby="setup-assignments" aria-describedby={errors.assignments?'assignments-error':undefined}>
    <h2 id="setup-assignments">Phân công người phỏng vấn</h2>{!data.interviewers.length&&<p>Chưa có người phỏng vấn.</p>}
    {errors.assignments && <small className="invalid" id="assignments-error">{errors.assignments}</small>}
    {data.interviewers.map(person=>{
      const index=form.assignments.findIndex(row=>row.interviewerId===person.id),row=form.assignments[index];
      const interviewerError=errors['assignments.'+index+'.interviewerId'];
      const errorId=person.id+'-assignment-error';
      return <fieldset key={person.id}><legend>{person.name}</legend><label className="check"><input type="checkbox" checked={!!row}
        aria-invalid={Boolean(interviewerError)} aria-describedby={interviewerError?errorId:undefined} onChange={()=>{
        change({...form,assignments:row?form.assignments.filter(item=>item!==row):[...form.assignments,{interviewerId:person.id,positionIds:[],slotIds:[]}]});
      }}/>Phân công phỏng vấn</label>
      {interviewerError && <small className="invalid" id={errorId}>{interviewerError}</small>}
      {row&&<div className="two-col"><Checks label="Vị trí phụ trách" groupId={person.id+'-positions'} items={data.departments.flatMap(d=>d.positions)} selected={row.positionIds}
        error={errors['assignments.'+index+'.positionIds']} onChange={positionIds=>changeRow(index,{positionIds})}/>
      <Checks label="Khung giờ có mặt" groupId={person.id+'-slots'} items={data.slots.map(s=>({id:s.id,name:s.startsAt.slice(0,10).split('-').reverse().join('/')+' · '+s.startsAt.slice(11)+' – '+s.endsAt.slice(11)}))}
        selected={row.slotIds} error={errors['assignments.'+index+'.slotIds']} onChange={slotIds=>changeRow(index,{slotIds})}/></div>}</fieldset>;
    })}</section><button className="button primary">Lưu cấu hình</button></fieldset><Notice error={failed}>{message}</Notice></form>;
}
export function Setup(){return <Page title="Cấu hình phỏng vấn"><Resource path={path}>{data=><SetupForm initial={data}/>}</Resource></Page>;}
