import {useId, useLayoutEffect, useRef} from 'react';

export function Dialog({open, onClose, title, children, returnFocus, busy=false}) {
  const ref = useRef(null);
  const titleId = useId();
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) {
      dialog.close();
      returnFocus?.current?.focus();
    }
  }, [open,returnFocus]);
  return <dialog ref={ref} className="sch-dialog" aria-labelledby={titleId}
    onCancel={event => { event.preventDefault(); if (!busy) onClose(); }}>
    {open && <>
      <div className="dialog-head">
        <h2 id={titleId}>{title}</h2>
        <button type="button" className="icon-button" aria-label="Đóng" disabled={busy} onClick={onClose}>✕</button>
      </div>
      {children}
    </>}
  </dialog>;
}
