// Small controls shared by the C8–C10 screens. Owner: Nguyễn Thái Cường — 24127336.
import {useId} from 'react';
export {Dialog} from '../../shared/Dialog.jsx';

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
