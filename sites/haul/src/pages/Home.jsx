import React,{useEffect,useState}from"react";
import{ArrowRight,MapPin}from"lucide-react";
import{ParallaxHero}from"@shared/components/ParallaxHero.jsx";
import{formatUGX}from"@shared/utils/format.js";
import{siteConfig}from"../site.js";
import AgentWidget from"@shared/components/AgentWidget.jsx";

export default function Home(){
 const[data,setData]=useState(null);
 const[error,setError]=useState(false);
 const[retry,setRetry]=useState(0);
 useEffect(()=>{
  const controller=new AbortController();
  setData(null);setError(false);
  fetch("/peer-data/trucks.json",{signal:controller.signal,headers:{Accept:"application/json"}})
   .then(response=>{if(!response.ok)throw new Error("FLEET_UNAVAILABLE");return response.json();})
   .then(value=>{if(!value||!Array.isArray(value.trucks))throw new Error("FLEET_INVALID");setData(value);})
   .catch(reason=>{if(reason?.name!=="AbortError")setError(true);});
  return()=>controller.abort();
 },[retry]);
 return <>
  <ParallaxHero config={siteConfig} aside={
   <div>
    <span className="hero-fact-label">Illustrative carrier offer</span>
    <strong className="hero-fact-title">Masindi <span aria-hidden="true">→</span> Kampala</strong>
    <span className="hero-fact-detail">3-tonne capacity · sample trip quote</span>
   </div>
  }>
   <span className="kicker">{siteConfig.heroBadge}</span>
   <h1 className="display-title">{siteConfig.heroTitle}</h1>
   <p className="lead">{siteConfig.heroDescription}</p>
   <div className="hero-bottom">
    <a className="btn" href="#fleet">Browse fleet offers <ArrowRight size={16} aria-hidden="true"/></a>
    <a className="btn ghost" href="https://87e87158.haysel.pages.dev/#guided-demo">View buyer workflow <ArrowRight size={16} aria-hidden="true"/></a>
   </div>
  </ParallaxHero>

  <section className="section" id="fleet">
   <div className="container">
    <div className="section-heading">
     <div><span className="kicker">Carrier catalogue · example offers</span><h2>Capacity and trip quotes by route.</h2></div>
     <span className="pill">Demo fixtures · UGX</span>
    </div>
    <p className="sample-note">These example routes illustrate how a carrier can publish capacity and pricing towards Kampala. The vehicles, dates and prices below are fictional; they are not live dispatch availability.</p>
    {error&&<div className="notice error" role="alert">The published Haul fleet could not be loaded. <button className="btn ghost" style={{marginLeft:8}} onClick={()=>setRetry(x=>x+1)}>Retry</button></div>}
    {!data&&!error&&<div className="catalogue-empty" role="status">Loading the published fleet offers…</div>}
    {data&&data.trucks.length===0&&<div className="catalogue-empty">No sample vehicles are currently listed.</div>}
    <div className="catalogue-grid">
     {(data?.trucks||[]).map(truck=><article className="offer-card offer-card--fleet" key={truck.id}>
      <div className="offer-top">
       <span className="offer-tag">{truck.capacityTonnes} tonne payload</span>
       <span className="offer-state">{truck.status}</span>
      </div>
      <h3 className="offer-title">{truck.origin} <span aria-hidden="true">→</span> {truck.destination}</h3>
      <p className="offer-route"><MapPin size={14} aria-hidden="true"/> {truck.id} · Available {truck.availableDate}</p>
      <div className="offer-bottom">
       <div className="offer-price"><strong>{formatUGX(truck.pricePerTrip)}</strong><small>per trip</small></div>
       <div className="offer-quantity">Published<br/>trip quote</div>
      </div>
     </article>)}
    </div>
    <div className="notice warning catalogue-warning">A carrier must verify driver, vehicle, route conditions, payload and final quote before accepting an actual shipment.</div>
   </div>
  </section>

  <section className="section process-section" id="process">
   <div className="container">
    <div className="section-heading">
     <div><span className="kicker">How a carrier offer moves</span><h2>Publish a route. Let buyers compare the trip.</h2></div>
     <p className="lead" style={{maxWidth:420}}>Capacity and trip pricing remain under the carrier's control. A public quote is not a dispatch commitment.</p>
    </div>
    <ol className="workflow">
     <li className="workflow-step"><span className="workflow-step-index">01 / LIST</span><h3>Publish capacity</h3><p>Set your origin, destination, payload, availability date and trip price.</p></li>
     <li className="workflow-step"><span className="workflow-step-index">02 / QUOTE</span><h3>Match a real load profile</h3><p>Buyers compare the carrier's published route and payload against a selected farm lot.</p></li>
     <li className="workflow-step"><span className="workflow-step-index">03 / CONFIRM</span><h3>Retain dispatch control</h3><p>The carrier rechecks its current fleet version and quote before its owner-origin action is confirmed.</p></li>
    </ol>
   </div>
  </section>

  <section className="section" id="agent">
   <div className="container owner-section">
    <div className="owner-copy">
     <span className="kicker">Carrier-owned quote and reservation</span>
     <h2>Publish capacity. Keep control of dispatch.</h2>
     <p className="lead">The Haul agent reads published fleet data and can prepare a reservation proposal using the latest fleet version and quoted price. This site's browser runtime handles the visitor confirmation.</p>
     <p className="muted">The current reservation ledger is a browser-local demonstration, not a shared dispatch system.</p>
    </div>
    <AgentWidget mountId="haysel-haul-agent" title="Ask Haysel Haul"/>
   </div>
  </section>
 </>;
}
