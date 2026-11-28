import {useState} from 'react';
import {Navigate,useLocation} from 'react-router-dom';
import {homes,useSession} from '../shared/session.jsx';
import {Field,Notice,Page} from '../shared/ui.jsx';
import {loginErrors} from '../../../shared/validation.js';
export function Login() {
  const {signIn,user}=useSession(), location=useLocation();
  const [values,set]=useState({email:'',password:''});
  const [tried,tryForm]=useState(false),[busy,setBusy]=useState(false);
  const [message,setMessage]=useState(''),[server,setServer]=useState({});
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
  return <div className="narrow"><Page title="Đăng nhập"><form className="panel" noValidate onSubmit={submit}>
    <Field type="email" label="Email" autoComplete="username" {...bind('email')}/>
    <Field type="password" label="Mật khẩu" autoComplete="current-password" {...bind('password')}/>
    <Notice error>{message}</Notice><button className="button primary" disabled={busy}>{busy?'Đang đăng nhập…':'Đăng nhập'}</button>
  </form></Page></div>;
}
