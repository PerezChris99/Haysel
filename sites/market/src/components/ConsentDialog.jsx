import React,{useEffect,useRef,useState} from "react";

export default function ConsentDialog({open,deal,onCancel,onConfirm,busy=false}){
  const dialogRef=useRef(null);
  const[checked,setChecked]=useState(false);
  useEffect(()=>{
    const dialog=dialogRef.current;
    if(!open){setChecked(false);if(dialog?.open)dialog.close();return;}
    if(dialog&&!dialog.open)dialog.showModal();
    return()=>{if(dialog?.open)dialog.close();};
  },[open]);
  if(!open||!deal)return null;
  const onDialogCancel=event=>{event.preventDefault();if(!busy)onCancel();};
  return <dialog ref={dialogRef} className="dialog" aria-labelledby="consent-title" aria-describedby="consent-description" onCancel={onDialogCancel}>
    <span className="kicker">Visitor confirmation</span>
    <h2 id="consent-title">Confirm this demonstration deal?</h2>
    <p id="consent-description" className="muted">You are reviewing the following sample transaction:</p>
    <ul>
      <li>Farm lot <strong>{deal.lot.id}</strong> from Haysel Farm</li>
      <li>Truck <strong>{deal.truck.id}</strong> from Haysel Haul</li>
      <li>Sample combined total <strong>{new Intl.NumberFormat("en-UG",{style:"currency",currency:"UGX",maximumFractionDigits:0}).format(deal.total)}</strong></li>
    </ul>
    <div className="notice warning">This is a browser-local demo receipt only. It does not contact the farms' reservation systems or reserve inventory for anyone else. In the live agent path, the owning Farm and Haul sites must each authorize their own write.</div>
    <label style={{display:"flex",alignItems:"start",gap:10,marginTop:18,fontSize:".9rem"}}>
      <input type="checkbox" checked={checked} onChange={event=>setChecked(event.target.checked)}/>
      <span>I understand this is demonstration data and not a real reservation.</span>
    </label>
    <div className="dialog-actions">
      <button className="btn ghost" onClick={onCancel} disabled={busy}>Cancel</button>
      <button className="btn" onClick={onConfirm} disabled={!checked||busy}>{busy?"Recording…":"Record demo receipt"}</button>
    </div>
  </dialog>;
}
