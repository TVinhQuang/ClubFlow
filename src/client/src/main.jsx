import {useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {BrowserRouter,Link,NavLink,Route,Routes,useLocation,useNavigate} from 'react-router-dom';
import {Guard,homes,SessionProvider,useSession} from './shared/session.jsx';
import {Page,Resource,dateTime} from './shared/ui.jsx';
import {PublicPage} from './pages/Public.jsx';
import {Login} from './pages/Login.jsx';
import {Campaign} from './pages/Campaign.jsx';
import {DemoClock} from './shared/DemoClock.jsx';
import avatar from './design/avatar.png';
import './design/fonts/fonts.css';
import './design/tokens.css';
import './design/base.css';
import './design/shell.css';
import './design/campaign.css';
import './styles.css';

const roleNames={executive:'Ban điều hành',applicant:'Ứng viên',interviewer:'Người phỏng vấn'};
const extensions=Object.values(import.meta.glob('./features/*/routes.jsx',{eager:true})).flatMap(module=>module.default);
const pages=[
  {path:'/executive/campaign',role:'executive',label:'Chuẩn bị đợt tuyển',component:Campaign,step:'C3'},
  ...extensions
];
function ApplyHandoff(){
  return <Page title="Ứng tuyển"><p className="panel">Biểu mẫu nộp hồ sơ đang được nhóm tích hợp.</p><Link to="/">Xem lại đợt tuyển</Link></Page>;
}
if (!pages.some(p=>p.path==='/applicant/apply')) pages.push({path:'/applicant/apply',role:'applicant',component:ApplyHandoff});
function Home({role}) {
  return <Page title={roleNames[role]}><Resource path="/api/campaigns/current">{({campaign,confirmed})=><section className="panel"><h2>{campaign?.name||'Chưa có đợt tuyển công khai'}</h2>
  {campaign&&<><p>{campaign.club}</p><p>Hạn nộp · {dateTime(campaign.closesAt)}</p></>}
  {confirmed&&<p>Lịch phỏng vấn đã xác nhận.</p>}<div className="actions">
  {pages.filter(p=>p.role===role && p.label && !p.path.includes(':')).map(p=><Link key={p.path} to={p.path}>{p.label}</Link>)}<Link to="/">Xem đợt tuyển</Link></div></section>}</Resource></Page>;
}
const steps=[
  {step:'C3',name:'Chuẩn bị đợt tuyển',description:'Thông tin và vị trí tuyển dụng'},
  {step:'C7',name:'Duyệt hồ sơ',description:'Xem CV và chọn ứng viên'},
  {step:'C8',name:'Xếp lịch phỏng vấn',description:'Sắp lịch và xác nhận'}
];
function ExecutiveWorkflow({pathname}) {
  return <div className="workspace-context">
    <div className="workspace-heading">
    <nav className="workspace-breadcrumb" aria-label="Vị trí hiện tại">
      <Link to="/">Khám phá CLB</Link><span aria-hidden="true">›</span>
      <Link to="/executive">Không gian quản lý</Link>
    </nav>
    <DemoClock/>
    </div>
    <nav className="workflow-tabs" aria-label="Các bước tuyển thành viên">
      {steps.map(({step,name,description},index)=>{
        const path=pages.find(page=>page.role==='executive' && page.step===step)?.path;
        const active=pathname===path || (step==='C3' && pathname==='/executive/setup');
        const content=<><span className="step-number" aria-hidden="true">{index+1}</span><span>
          <strong>{name}</strong><small>{path?description:'Đang tích hợp'}</small>
        </span></>;
        if (path) return <Link key={step} className={'workflow-step'+(active?' active':'')} to={path} aria-current={active?'step':undefined}>{content}</Link>;
        return <span key={step} className="workflow-step pending" aria-disabled="true">{content}</span>;
      })}
    </nav>
  </div>;
}
function Shell(){
  const {user,signOut}=useSession(),navigate=useNavigate(),location=useLocation();
  const [dark,setDark]=useState(()=>localStorage.getItem('clubflow.theme')==='dark');
  useEffect(()=>{document.documentElement.dataset.theme=dark?'dark':'light';localStorage.setItem('clubflow.theme',dark?'dark':'light');},[dark]);
  const initials=user?.name.split(/\s+/).slice(-2).map(word=>word[0]).join('');
  return <><a className="skip-link" href="#main">Đến nội dung chính</a><header className="site-header"><div className="header-inner">
    <Link to="/" className="brand" aria-label="ClubFlow"><img src="/favicon.svg" alt="" className="brand-symbol"/><span>ClubFlow<span className="brand-period">.</span></span></Link>
    <nav className="site-navigation" aria-label="Điều hướng chính"><NavLink end to="/">Đợt tuyển thành viên</NavLink>{user&&<NavLink to={homes[user.role]}>{roleNames[user.role]}</NavLink>}</nav>
    <div className="header-actions">
      <button className="icon-button theme-toggle" type="button" onClick={()=>setDark(!dark)} aria-label={dark?'Giao diện sáng':'Giao diện tối'} title={dark?'Giao diện sáng':'Giao diện tối'}>{dark?'☀':'☾'}</button>
      {user?<><div className="account-identity">
        {user.role==='executive'?<img className="account-avatar" src={avatar} width="40" height="40" alt=""/>:<span className="account-avatar account-initials" aria-hidden="true">{initials}</span>}
        <span className="account-label"><strong>{user.name}</strong><small>{roleNames[user.role]}</small></span>
      </div><button className="button button-secondary" type="button" onClick={()=>{signOut();navigate('/login',{replace:true});}}>Đăng xuất</button></>:<Link className="button button-secondary" to="/login">Đăng nhập</Link>}
    </div></div></header>
    {user?.role==='executive' && location.pathname.startsWith('/executive') && <ExecutiveWorkflow pathname={location.pathname}/>}
    <main id="main" tabIndex="-1"><Routes location={location}><Route path="/" element={<PublicPage/>}/><Route path="/login" element={<Login/>}/>
    {Object.entries(homes).map(([role,path])=><Route key={path} path={path} element={<Guard role={role}><Home role={role}/></Guard>}/>)}
    {pages.map(({role,path,component:Component})=><Route key={path} path={path} element={<Guard role={role}><Component/></Guard>}/>)}
    <Route path="*" element={<Page title="Không tìm thấy trang"><Link to="/">Về đợt tuyển</Link></Page>}/></Routes></main></>;
}
createRoot(document.getElementById('root')).render(<BrowserRouter><SessionProvider><Shell/></SessionProvider></BrowserRouter>);
