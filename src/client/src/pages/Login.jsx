import {useState} from 'react';
import {Navigate,useLocation} from 'react-router-dom';
import {homes,useSession} from '../shared/session.jsx';
import {Field,Notice,Page} from '../shared/ui.jsx';
import {loginErrors} from '../../../shared/validation.js';
export function Login() {
  const {signIn,user}=useSession(), location=useLocation();
  const [values,set]=useState({email:'',password:''});
  const [tried,tryForm]=useState(false),[busy,setBusy]=useState(false);
  const [message,setMessage]=useState(location.state?.sessionExpired ? 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.' : '');
  const [server,setServer]=useState({});
  const errors=tried?{...loginErrors(values),...server}:{};
  const from=location.state?.from;
  const destination=typeof from==='string' && /^\/(?!\/)/.test(from) ? from : homes[user?.role];
  if (user) return <Navigate replace to={destination}/>;
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    tryForm(true);setServer({});setMessage('');
    if (Object.keys(loginErrors(values)).length) return;
    setBusy(true);
    try {
      await signIn(values);
    } catch(err){setMessage(err.message);setServer(err.fields||{});}
    finally {setBusy(false);}
  }
  function bind(key){return {value:values[key],onChange:e=>{set({...values,[key]:e.target.value});setServer({});setMessage('');},error:errors[key]};}
  return <div className="login-layout"><section className="login-intro">
    <Page title="Đăng nhập ClubFlow">
      <p>Dùng tài khoản câu lạc bộ đã cấp để vào đúng không gian của bạn.</p>
      <dl>
        <div><dt>Ban điều hành</dt><dd>Chuẩn bị đợt tuyển và cấu hình phỏng vấn.</dd></div>
        <div><dt>Ứng viên</dt><dd>Xem vị trí tuyển và theo dõi hồ sơ của mình.</dd></div>
        <div><dt>Người phỏng vấn</dt><dd>Vào không gian dành cho người phỏng vấn.</dd></div>
      </dl>
    </Page>
  </section><form className="panel login-form" noValidate onSubmit={submit}>
    <h2>Tài khoản của bạn</h2>
    <Field type="email" label="Email" autoComplete="username" {...bind('email')}/>
    <Field type="password" label="Mật khẩu" autoComplete="current-password" {...bind('password')}/>
    <Notice error>{message}</Notice><button className="button primary" disabled={busy}>{busy?'Đang đăng nhập…':'Đăng nhập'}</button>
  </form></div>;
}
