import React,{useEffect,useState}from"react";
import{ArrowRight,MapPin,Truck}from"lucide-react";
import{ParallaxHero}from"@shared/components/ParallaxHero.jsx";
import{Card}from"@shared/components/Card.jsx";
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
   .catch(reason=>{if(reason.name!=="AbortError")setError(true);});
  return()=>controller.abort();
 },[retry]);
 return <>
  <ParallaxHero config={siteConfig}>
   <span className="kicker">{siteConfig.heroBadge}</span>
   <h1 className="display-title">{siteConfig.heroTitle}</h1>
   <p className="lead">{siteConfig.heroDescription}</p>
   <div className="hero-bottom">
    <a className="btn" href="#fleet">Explore fleet <ArrowRight size={17} aria-hidden="true"/></a>
    <a className="btn ghost" href="https://haysel-market.pages.dev/#guided-demo">Run the Haysel deal <ArrowRight size={17} aria-hidden="true"/></a>
    <span className="hero-stat"><strong>Haul</strong><span>owner-published quotes<br/>and truck actions</span></span>
   </div>
  </ParallaxHero>
  <section className="section" id="fleet">
   <div className="container">
    <div className="section-heading">
     <div><span className="kicker">Uganda example · published transport catalogue</span><h2>Sample haulage routes to Kampala.</h2></div>
     <span className="pill">Sample data · UGX</span>
    </div>
    <div className="notice" style={{marginBottom:18}}>The demonstration includes sample capacity and trip quotes for routes such as Masindi to Kampala. Carriers would publish and control their own route coverage and UGX quotes; these sample values are not live dispatch availability.</div>
    {error&&<div className="notice error" role="alert">We couldn't load the Haul fleet catalogue. The published sample data may be temporarily unavailable. <button className="btn ghost" style={{marginLeft:8}} onClick={()=>setRetry(x=>x+1)}>Retry fleet</button></div>}
    {!data&&!error&&<div className="panel" style={{padding:24}} role="status">Loading the published fleet catalogue…</div>}
    {data&&data.trucks.length===0&&<div className="notice">There are no available sample vehicles in this catalogue right now. Check back after a carrier publishes capacity.</div>}
    <div className="grid-2">
     {(data?.trucks||[]).map(truck=><Card key={truck.id} style={{padding:22}}>
      <div style={{display:"flex",justifyContent:"space-between",gap:12}}><span className="pill">{truck.capacityTonnes} tonne capacity</span><span className="eyebrow">{truck.status}</span></div>
      <h3 style={{fontSize:"1.35rem",margin:"18px 0 4px"}}>{truck.id}</h3>
      <p className="muted"><MapPin size={14} style={{verticalAlign:"-2px"}} aria-hidden="true"/> {truck.origin} → {truck.destination}</p>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"end",gap:14}}>
       <div><strong style={{fontSize:"1.2rem"}}>{formatUGX(truck.pricePerTrip)}</strong><div className="eyebrow">per trip</div></div>
       <span className="muted">Available {truck.availableDate}</span>
      </div>
     </Card>)}
    </div>
    <div className="notice warning" style={{marginTop:20}}>These are demonstration quotes. A carrier must verify dispatch, route conditions, capacity and final price before accepting a real shipment.</div>
   </div>
  </section>
  <section className="section" id="process">
   <div className="container grid-2">
    <div><span className="kicker">Carrier-owned actions</span><h2 style={{fontSize:"2.5rem",letterSpacing:"-.05em"}}>The carrier owns the quote and truck reservation.</h2><p className="lead">Haysel Haul publishes quote_truck and reserve_truck. The agent can compare public capacity; only the owning origin can confirm its reservation action.</p></div>
    <AgentWidget mountId="haysel-haul-agent" title="Ask Haysel Haul"/>
   </div>
  </section>
 </>;
}
