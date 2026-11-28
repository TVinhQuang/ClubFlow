import {useEffect,useId,useState} from 'react';
import {useSession} from './session.jsx';
export function Resource({path,children}) {
  const {api}=useSession();
  const [version,retry]=useState(0);
  const [result,setResult]=useState(null);
  useEffect(()=>{
    const controller = new AbortController();
    setResult(null);
    api(path,{signal:controller.signal}).then(data => {
      if (!controller.signal.aborted) setResult({data,path,version});
    }, error => {
      if (!controller.signal.aborted) setResult({error,path,version});
    });
    return () => controller.abort();
  },[path,api,version]);
  if (!result || result.path !== path || result.version !== version) return <p role="status" className="panel feedback">Đang tải dữ liệu…</p>;
  if (result.error) return <div role="alert" className="panel feedback"><p>{result.error.message}</p><button type="button" onClick={()=>retry(n=>n+1)}>Thử lại</button></div>;
  return children(result.data);
}
export function Field({label,error,multiline=false,...props}) {
  const id=useId();
  const Control=multiline?'textarea':'input';
  return <div className="field"><label htmlFor={id}>{label}</label><Control id={id} {...props} aria-invalid={Boolean(error)} aria-describedby={error?id+'-error':undefined}/>
    {error && <small className="invalid" id={id+'-error'}>{error}</small>}</div>;
}
export function Notice({children,error=false}) {
  return children ? <p className={error?'notice invalid':'notice'} role={error?'alert':'status'}>{children}</p> : null;
}
export function Page({title,children}) {
  useEffect(()=>{document.title=title+' · ClubFlow';},[title]);
  return <><h1>{title}</h1>{children}</>;
}
export const dateTime = value => value ? value.slice(0,10).split('-').reverse().join('/')+' · '+value.slice(11,16) : 'Chưa chọn';
