// Small controls shared by the C8–C10 screens. Owner: Nguyễn Thái Cường — 24127336.
import {useEffect,useId,useRef} from 'react';

/** A labelled <select> whose error sits next to it and is tied with aria-describedby. */
export function Select({label,value,onChange,options,error,disabled,hint}) {
  const id=useId();
  const described=[error?id+'-error':null,hint?id+'-hint':null].filter(Boolean).join(' ')||undefined;
  return <div className="field">
    <label htmlFor={id}>{label}</label>
    <select id={id} value={value} disabled={disabled} aria-invalid={Boolean(error)} aria-describedby={described}
      onChange={e=>onChange(e.target.value)}>
      {options.map(option=><option key={option.value} value={option.value}>{option.label}</option>)}
    </select>
    {hint && <small className="sch-hint" id={id+'-hint'}>{hint}</small>}
    {error && <small className="invalid" id={id+'-error'}>{error}</small>}
  </div>;
}

/**
 * Native modal <dialog>. Escape (the browser's cancel) closes it through onClose, and focus goes back
 * to the element in returnFocus.current, the button that opened it.
 */
export function Dialog({open,onClose,title,children,returnFocus}) {
  const ref=useRef(null);
  const titleId=useId();
  const closeRef=useRef(onClose);
  closeRef.current=onClose;
  useEffect(()=>{
    const dialog=ref.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  },[open]);
  useEffect(()=>{
    const dialog=ref.current;
    const handle=()=>{closeRef.current(); returnFocus?.current?.focus?.();};
    dialog.addEventListener('close',handle);
    return ()=>dialog.removeEventListener('close',handle);
  },[returnFocus]);
  return <dialog ref={ref} className="sch-dialog" aria-labelledby={titleId}>
    {open && <>
      <div className="dialog-head"><h2 id={titleId}>{title}</h2>
        <button type="button" className="icon-button" aria-label="Đóng" onClick={()=>ref.current.close()}>✕</button></div>
      {children}
    </>}
  </dialog>;
}
