import React from"react";
import{Card}from"@shared/components/Card.jsx";
import{formatUGX}from"@shared/utils/format.js";
export default function DealCard({deal,onConfirm,confirmed=false}){
 if(!deal)return null;
 const local=deal.sourceMode==="local_demo_snapshot";
 return <Card className="p-6" style={{padding:24}}>
  <div style={{display:"flex",justifyContent:"space-between",gap:16,flexWrap:"wrap"}}>
   <span className="pill"><span className="dot"/>{local?"Local demo snapshot":"Published peer snapshots"}</span><span className="eyebrow">DEAL PREVIEW</span>
  </div>
  <div className="grid-2" style={{marginTop:24}}>
   <div><div className="eyebrow">Farm lot</div><h3 style={{fontSize:"1.25rem",margin:"6px 0"}}>{deal.lot.id} · {deal.lot.grade} grade</h3><p className="muted" style={{margin:0}}>{deal.lot.crop} · {deal.quantityTonnes} tonnes · {deal.lot.location}</p><strong>{formatUGX(deal.produceCost)}</strong><p className="eyebrow">Produce cost</p></div>
   <div><div className="eyebrow">Transport</div><h3 style={{fontSize:"1.25rem",margin:"6px 0"}}>{deal.truck.id}</h3><p className="muted" style={{margin:0}}>{deal.truck.origin} → {deal.truck.destination} · {deal.truck.capacityTonnes} tonne capacity</p><strong>{formatUGX(deal.transportCost)}</strong><p className="eyebrow">Trip quote</p></div>
  </div>
  <div style={{height:1,background:"var(--haysel-line)",margin:"22px 0"}}/>
  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:16,flexWrap:"wrap"}}><div><span className="eyebrow">Combined total</span><div style={{fontSize:"clamp(1.8rem,4vw,2.5rem)",fontWeight:720,letterSpacing:"-.055em"}}>{formatUGX(deal.total)}</div></div><div className="pill">Delivery requested by {new Date(`${deal.deadline}T00:00:00`).toLocaleDateString("en-UG",{weekday:"short",day:"numeric",month:"short",year:"numeric"})}</div></div>
  <p className="muted" style={{marginBottom:18}}>{deal.why}</p>
  {confirmed?<div className="notice">Demo confirmation recorded in this browser. No shared stock or truck has been reserved.</div>:<button className="btn" onClick={onConfirm}>Review demo confirmation <span aria-hidden="true">→</span></button>}
 </Card>;
}
