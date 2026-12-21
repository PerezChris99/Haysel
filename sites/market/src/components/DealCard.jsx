import React from "react";
import{formatUGX}from"@shared/utils/format.js";

export default function DealCard({deal,onConfirm,confirmed=false}){
 if(!deal)return null;
 const local=deal.sourceMode==="local_demo_snapshot";
 return <article className="deal-card">
  <div className="offer-top">
   <span className="offer-tag">{local?"Local demo snapshot":"Published peer snapshots"}</span>
   <span className="offer-state">Deal preview</span>
  </div>
  <div className="deal-columns">
   <section className="deal-line">
    <span className="eyebrow">Farm lot</span>
    <h3>{deal.lot.id} · {deal.lot.grade} grade</h3>
    <p>{deal.lot.crop} · {deal.quantityTonnes} tonnes · {deal.lot.location}</p>
    <strong>{formatUGX(deal.produceCost)}</strong>
    <small>Produce cost</small>
   </section>
   <section className="deal-line">
    <span className="eyebrow">Transport</span>
    <h3>{deal.truck.id}</h3>
    <p>{deal.truck.origin} → {deal.truck.destination} · {deal.truck.capacityTonnes} tonne capacity</p>
    <strong>{formatUGX(deal.transportCost)}</strong>
    <small>Trip quote</small>
   </section>
  </div>
  <div className="deal-total">
   <div><span className="eyebrow">Combined demonstration total</span><strong>{formatUGX(deal.total)}</strong></div>
   <span className="pill">Requested by {new Date(`${deal.deadline}T00:00:00`).toLocaleDateString("en-UG",{weekday:"short",day:"numeric",month:"short",year:"numeric"})}</span>
  </div>
  <p className="muted">{deal.why}</p>
  {confirmed?<div className="notice">Demo receipt recorded in this browser. No shared stock or truck has been reserved.</div>:<button className="btn" onClick={onConfirm}>Review demo confirmation <span aria-hidden="true">→</span></button>}
 </article>;
}
