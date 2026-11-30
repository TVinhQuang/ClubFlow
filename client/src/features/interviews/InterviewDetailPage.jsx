// C10 — one assigned interview: the CV and the single assessment. Calls GET /api/interviews/:applicationId,
// POST /api/interviews/:applicationId/assessment and GET /api/applications/:id/cv.
// Owner: Nguyễn Thái Cường — 24127336.
import {useId,useState} from 'react';
import {Link,useParams} from 'react-router-dom';
import {useSession} from '../../shared/session.jsx';
import {Field,Notice,Page,Resource,dateTime} from '../../shared/ui.jsx';
import {MAX_SUMMARY,assessmentErrors} from '../../../../shared/schedule.js';
import {Select} from '../schedule/controls.jsx';
import {AssessmentPill,timeSpan} from './InterviewsPage.jsx';
import './interviews.css';

const RECOMMENDATIONS={pass:'Đạt',fail:'Không đạt'};

function AssessmentView({assessment}) {
  return <dl className="iv-facts">
    <div><dt>Người đánh giá</dt><dd>{assessment.interviewerName}</dd></div>
    <div><dt>Điểm</dt><dd>{assessment.rating}/5</dd></div>
    <div><dt>Đề xuất</dt><dd>{RECOMMENDATIONS[assessment.recommendation]}</dd></div>
    <div><dt>Gửi lúc</dt><dd>{dateTime(assessment.submittedAt)}</dd></div>
    <div className="iv-wide"><dt>Nhận xét</dt><dd className="iv-text">{assessment.summary}</dd></div>
  </dl>;
}

function AssessmentForm({applicationId,onSaved}) {
  const {api}=useSession();
  const [form,setForm]=useState({rating:'',recommendation:'',summary:''});
  const [tried,setTried]=useState(false);
  const [server,setServer]=useState({});
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState({text:'',error:false,link:false});
  const groupId=useId();
  const body={rating:form.rating===''?null:Number(form.rating),recommendation:form.recommendation,summary:form.summary};
  const errors={...(tried?assessmentErrors(body):{}),...server};
  const change=(key,value)=>{setForm(prev=>({...prev,[key]:value}));setServer({});};
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    setTried(true);setServer({});
    if (Object.keys(assessmentErrors(body)).length) {setMessage({text:'Kiểm tra các trường được đánh dấu.',error:true});return;}
    setBusy(true);setMessage({text:''});
    try {
      const result=await api('/api/interviews/'+encodeURIComponent(applicationId)+'/assessment',{method:'POST',body});
      onSaved(result.interview);
    } catch (err) {
      setServer(err.fields||{});
      setMessage({text:err.message,error:true,link:[403,404,409].includes(err.status)});
    } finally {setBusy(false);}
  }
  const count=form.summary.trim().length;
  return <form noValidate onSubmit={submit}>
    <fieldset className="form-fields" disabled={busy}>
      <Select label="Điểm (1–5)" value={form.rating} error={errors.rating} onChange={value=>change('rating',value)}
        options={[{value:'',label:'Chọn điểm'},...[1,2,3,4,5].map(n=>({value:String(n),label:String(n)}))]}/>
      <fieldset aria-describedby={errors.recommendation?groupId:undefined}>
        <legend>Đề xuất</legend>
        {Object.entries(RECOMMENDATIONS).map(([value,label])=><label className="check" key={value}>
          <input type="radio" name="recommendation" value={value} checked={form.recommendation===value}
            aria-invalid={Boolean(errors.recommendation)} aria-describedby={errors.recommendation?groupId:undefined}
            onChange={()=>change('recommendation',value)}/>{label}</label>)}
        {errors.recommendation && <small className="invalid" id={groupId}>{errors.recommendation}</small>}
      </fieldset>
      <Field multiline label="Nhận xét" value={form.summary} maxLength={MAX_SUMMARY} rows={5} error={errors.summary}
        onChange={e=>change('summary',e.target.value)}/>
      <p className={'iv-count'+(count>MAX_SUMMARY?' over':'')} aria-live="polite">{count}/{MAX_SUMMARY} ký tự</p>
      <button className="button primary">{busy?'Đang gửi…':'Gửi đánh giá'}</button>
    </fieldset>
    <Notice error={message.error}>{message.text}</Notice>
    {message.link && <p><Link to="/interviewer/interviews">Về danh sách buổi phỏng vấn</Link></p>}
  </form>;
}

function Detail({initial,onRefresh}) {
  const {api}=useSession();
  const [interview,setInterview]=useState(initial);
  const [cvError,setCvError]=useState('');
  const [saved,setSaved]=useState(false);
  async function openCv() {
    setCvError('');
    try {
      const blob=await api('/api/applications/'+encodeURIComponent(interview.applicationId)+'/cv');
      const url=URL.createObjectURL(blob);
      window.open(url,'_blank','noopener');
      setTimeout(()=>URL.revokeObjectURL(url),15000);
    } catch (err) {setCvError(err.message||'Không mở được tệp CV.');}
  }
  return <div className="iv-detail">
    <section className="panel" aria-labelledby="iv-info-title">
      <div className="iv-card-head"><h2 id="iv-info-title">{interview.studentName}</h2><AssessmentPill assessment={interview.assessment}/></div>
      <dl className="iv-facts">
        <div><dt>Hồ sơ</dt><dd>{interview.applicationId}</dd></div>
        <div><dt>Vị trí</dt><dd>{interview.positionName} · {interview.departmentName}</dd></div>
        <div><dt>Thời gian</dt><dd>{timeSpan(interview)}</dd></div>
        <div><dt>Phòng</dt><dd>{interview.roomName}</dd></div>
        <div><dt>Năm học</dt><dd>{interview.year}</dd></div>
        <div><dt>Ngành</dt><dd>{interview.major}</dd></div>
      </dl>
      <h3>Bài viết động lực</h3>
      <p className="iv-text">{interview.motivation}</p>
      <div className="iv-cv">
        <span>{interview.cvFileName}</span>
        <button type="button" className="button secondary" onClick={openCv}>Mở CV (PDF)</button>
      </div>
      <Notice error>{cvError}</Notice>
    </section>
    <section className="panel" aria-labelledby="iv-assessment-title">
      <h2 id="iv-assessment-title">Đánh giá phỏng vấn</h2>
      <Notice>{saved?'Đã gửi đánh giá. Mỗi buổi phỏng vấn chỉ có một đánh giá.':''}</Notice>
      {interview.assessment
        ? <AssessmentView assessment={interview.assessment}/>
        : interview.canAssess
          ? <AssessmentForm applicationId={interview.applicationId} onSaved={next=>{setInterview(next);setSaved(true);}}/>
          : <>
              <Notice>Có thể gửi đánh giá sau khi buổi phỏng vấn kết thúc lúc {dateTime(interview.endsAt)}.</Notice>
              <button type="button" className="button secondary" onClick={onRefresh}>Kiểm tra lại</button>
            </>}
    </section>
  </div>;
}

export function InterviewDetailPage() {
  const {applicationId}=useParams();
  const [version,setVersion]=useState(0);
  return <Page title={'Buổi phỏng vấn '+applicationId}>
    <p><Link className="iv-back" to="/interviewer/interviews">← Danh sách buổi phỏng vấn</Link></p>
    <Resource key={version} path={'/api/interviews/'+encodeURIComponent(applicationId)}>{({interview})=>
      <Detail key={interview.applicationId} initial={interview} onRefresh={()=>setVersion(count=>count+1)}/>
    }</Resource>
  </Page>;
}
