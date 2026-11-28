import {useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {BrowserRouter,Link,NavLink,Route,Routes,useLocation,useNavigate} from 'react-router-dom';
import {Guard,homes,SessionProvider,useSession} from './shared/session.jsx';
import {Page,Resource,dateTime} from './shared/ui.jsx';
import {PublicPage} from './pages/Public.jsx';
import {Login} from './pages/Login.jsx';
import {Campaign} from './pages/Campaign.jsx';
import {Setup} from './pages/Setup.jsx';
import '../../assets/fonts/fonts.css';
import '../../src/styles/tokens.css';
import '../../src/styles/base.css';
import './styles.css';

const roleNames={executive:'Ban điều hành',applicant:'Ứng viên',interviewer:'Người phỏng vấn'};
const extensions=Object.values(import.meta.glob('./features/*/routes.jsx',{eager:true})).flatMap(module=>module.default);
const pages=[
  {path:'/executive/campaign',role:'executive',label:'Chuẩn bị đợt tuyển',component:Campaign},
  {path:'/executive/setup',role:'executive',label:'Cấu hình phỏng vấn',component:Setup},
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
function Shell(){
  const {user,signOut}=useSession(),navigate=useNavigate(),location=useLocation();
  const [dark,setDark]=useState(()=>localStorage.getItem('clubflow.theme')==='dark');
  useEffect(()=>{document.documentElement.dataset.theme=dark?'dark':'light';localStorage.setItem('clubflow.theme',dark?'dark':'light');},[dark]);
  return <><a className="skip-link" href="#main">Đến nội dung chính</a><header className="top"><div className="top-inner">
    <Link to="/" className="wordmark" aria-label="ClubFlow"><img src="/favicon.svg" alt="" width="30" height="30"/>ClubFlow<span>.</span></Link>
    <nav aria-label="Điều hướng chính"><NavLink end to="/">Đợt tuyển</NavLink>{user&&<NavLink to={homes[user.role]}>{roleNames[user.role]}</NavLink>}</nav>
    <div className="account"><button onClick={()=>setDark(!dark)} aria-label={dark?'Giao diện sáng':'Giao diện tối'} title={dark?'Giao diện sáng':'Giao diện tối'}>{dark?'☀':'☾'}</button>
    {user?<><span className="username">{user.name}</span><button onClick={()=>{signOut();navigate('/login',{replace:true});}}>Đăng xuất</button></>:<Link to="/login">Đăng nhập</Link>}</div></div></header>
    <main id="main" tabIndex="-1"><Routes location={location}><Route path="/" element={<PublicPage/>}/><Route path="/login" element={<Login/>}/>
    {Object.entries(homes).map(([role,path])=><Route key={path} path={path} element={<Guard role={role}><Home role={role}/></Guard>}/>)}
    {pages.map(({role,path,component:Component})=><Route key={path} path={path} element={<Guard role={role}><Component/></Guard>}/>)}
    <Route path="*" element={<Page title="Không tìm thấy trang"><Link to="/">Về đợt tuyển</Link></Page>}/></Routes></main></>;
}
createRoot(document.getElementById('root')).render(<BrowserRouter><SessionProvider><Shell/></SessionProvider></BrowserRouter>);
