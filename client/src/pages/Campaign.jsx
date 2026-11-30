import {useState} from 'react';
import {Link} from 'react-router-dom';
import {campaignErrors} from '../../../shared/validation.js';
import {useSession} from '../shared/session.jsx';
import {dateTime,Field,Notice,Page,Resource} from '../shared/ui.jsx';
import {CampaignView} from './Public.jsx';
const draftPath='/api/campaigns/current/draft';
const blankPosition=()=>({id:crypto.randomUUID(),name:'',description:'',requirements:'',quota:null});
const blankDepartment=()=>({id:crypto.randomUUID(),name:'',positions:[blankPosition()]});
function LivePreview({campaign,onExpand}) {
  const positions = campaign.departments.flatMap(department=>department.positions);
  return <aside className="campaign-preview" aria-label="Xem trước trang ứng tuyển">
    <h2 className="preview-top">Ứng viên sẽ nhìn thấy</h2>
    <div className="preview-sheet">
      <div className="preview-cover"><strong>{campaign.club || 'Câu lạc bộ'}</strong></div>
      <div className="preview-content">
        <h3>{campaign.name || 'Chưa nhập tên đợt tuyển'}</h3>
        {campaign.description && <p>{campaign.description}</p>}
        <div className="preview-date">Nhận đơn {dateTime(campaign.opensAt)} – {dateTime(campaign.closesAt)}</div>
        <div className="preview-roles">{positions.map(position=><span key={position.id}>{position.name || 'Chưa nhập tên vị trí'}</span>)}</div>
      </div>
    </div>
    <button className="button button-secondary preview-expand" type="button" onClick={onExpand}>Xem đầy đủ đợt tuyển</button>
  </aside>;
}
function Editor({initial}) {
  const {api}=useSession();
  const [form,setForm]=useState(initial.campaign),[preview,setPreview]=useState(false);
  const [attempt,setAttempt]=useState(null),[busy,setBusy]=useState(false);
  const [message,setMessage]=useState(''),[server,setServer]=useState({}),[failed,setFailed]=useState(false);
  const [locked,setLocked]=useState(initial.confirmed);
  const validationErrors=publish=>campaignErrors(form,publish,initial.campaign.id,initial.interviewStartsAt);
  const errors={...(attempt===null?{}:validationErrors(attempt)),...server};
  function edit(update) {
    setForm(old => {const copy=structuredClone(old);update(copy);return copy;});
    setServer({});setMessage('');
  }
  async function submit(e) {
    e.preventDefault();
    if (busy || locked) return;
    const publish=e.nativeEvent.submitter?.value==='publish';
    setAttempt(publish);setServer({});setMessage('');
    if (Object.keys(validationErrors(publish)).length) {
      setFailed(true);setMessage('Kiểm tra các trường được đánh dấu.');return;
    }
    setBusy(true);
    try {
      const result=await api(publish?'/api/campaigns/current/publish':draftPath,{method:publish?'POST':'PUT',body:form});
      setForm(result.campaign);setLocked(result.confirmed);setFailed(false);
      setMessage(publish?'Đã công bố đợt tuyển.':'Đã lưu bản nháp.');
    } catch(err){setServer(err.fields||{});setMessage(err.message);setFailed(true);if(err.status===409)setLocked(true);}
    finally{setBusy(false);}
  }
  if (preview) return <><button onClick={()=>setPreview(false)}>Quay lại biểu mẫu</button><CampaignView campaign={form}/></>;
  const bind=(key)=>({value:form[key],error:errors[key],onChange:e=>edit(c=>{c[key]=e.target.value;})});
  return <div className="form-layout"><form noValidate onSubmit={submit}>
    <Notice>{locked?'Lịch đã xác nhận. Cấu hình đợt tuyển hiện chỉ đọc.':''}</Notice>
    <fieldset className="form-fields" disabled={busy || locked}><section className="form-panel"><h2>Thông tin đợt tuyển</h2>
    <div className="two-col"><Field label="Tên đợt tuyển" {...bind('name')}/><Field label="Câu lạc bộ" {...bind('club')}/></div>
    <Field multiline label="Giới thiệu" {...bind('description')}/><div className="two-col"><Field type="datetime-local" label="Mở đơn" {...bind('opensAt')}/>
    <Field type="datetime-local" label="Hạn nộp" {...bind('closesAt')}/></div><Field multiline label="Hướng dẫn ứng tuyển" {...bind('instructions')}/></section>
    <section className="form-panel"><h2>Ban và vị trí</h2>{!form.departments.length && <p>Chưa có ban nào.</p>}<Notice error>{errors.departments}</Notice>
    {form.departments.map((dep,i)=><fieldset key={dep.id}><legend>Ban {i+1}</legend>
      <Field label="Tên ban" value={dep.name} error={errors['departments.'+i+'.name']} onChange={e=>edit(c=>{c.departments[i].name=e.target.value;})}/>
      <Notice error>{errors['departments.'+i+'.positions']}</Notice>
      {dep.positions.map((pos,j)=><fieldset key={pos.id}><legend>Vị trí {j+1}</legend>
        {[['name','Tên vị trí'],['quota','Chỉ tiêu'],['description','Mô tả công việc'],['requirements','Yêu cầu']].map(([key,label])=><Field key={key} label={label} type={key==='quota'?'number':undefined}
          multiline={key==='description'||key==='requirements'} min={key==='quota'?1:undefined} value={pos[key]??''} error={errors['departments.'+i+'.positions.'+j+'.'+key]}
          onChange={e=>{const value=e.target.value;edit(c=>{c.departments[i].positions[j][key]=key==='quota'?(value===''?null:Number(value)):value;});}}/>)}
        <button type="button" onClick={()=>edit(c=>{c.departments[i].positions.splice(j,1);})}>Xóa vị trí</button></fieldset>)}
      <div className="actions"><button type="button" onClick={()=>edit(c=>{c.departments[i].positions.push(blankPosition());})}>Thêm vị trí</button>
      <button type="button" onClick={()=>edit(c=>{c.departments.splice(i,1);})}>Xóa ban</button></div></fieldset>)}
      <button type="button" onClick={()=>edit(c=>{c.departments.push(blankDepartment());})}>Thêm ban</button></section></fieldset>
    <Notice error={failed}>{message}</Notice><div className="panel actions"><button disabled={busy||locked} value="draft">Lưu bản nháp</button>
    <button type="button" onClick={()=>setPreview(true)}>Xem trước</button><button className="button primary" value="publish" disabled={busy||locked}>Công bố đợt tuyển</button>
    <Link to="/executive/setup">Cấu hình phỏng vấn</Link></div></form>
    <LivePreview campaign={form} onExpand={()=>setPreview(true)}/>
  </div>;
}
export function Campaign(){return <Page title="Chuẩn bị đợt tuyển"><Resource path={draftPath}>{data=><Editor initial={data}/>}</Resource></Page>;}
