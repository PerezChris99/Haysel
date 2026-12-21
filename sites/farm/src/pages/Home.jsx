import React,{useEffect,useState}from"react";
import{ArrowRight,MapPin,PackageCheck,Sprout}from"lucide-react";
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
  fetch("/peer-data/lots.json",{signal:controller.signal,headers:{Accept:"application/json"}})
   .then(response=>{if(!response.ok)throw new Error("CATALOGUE_UNAVAILABLE");return response.json();})
   .then(value=>{if(!value||!Array.isArray(value.lots))throw new Error("CATALOGUE_INVALID");setData(value);})
   .catch(reason=>{if(reason.name!=="AbortError")setError(true);});
  return()=>controller.abort();
 },[retry]);
 return <>
  <ParallaxHero config={siteConfig}>
   <span className="kicker">{siteConfig.heroBadge}</span>
   <h1 className="display-title">{siteConfig.heroTitle}</h1>
   <p className="lead">{siteConfig.heroDescription}</p>
   <div className="hero-bottom">
    <a className="btn" href="#lots">View harvest lots <ArrowRight size={17} aria-hidden="true"/></a>
    <a className="btn ghost" href="https://haysel-market.pages.dev/#guided-demo">Run the Haysel deal <ArrowRight size={17} aria-hidden="true"/></a>
    <span className="hero-stat"><strong>Farm</strong><span>owner-published catalogue<br/>and reservation action</span></span>
   </div>
  </ParallaxHero>
  <section className="section" id="lots">
   <div className="container">
    <div className="section-heading">
     <div><span className="kicker">Uganda example · published lot catalogue</span><h2>Sample harvest lots from Ugandan growing areas.</h2></div>
     <span className="pill">Sample data · UGX</span>
    </div>
    <div className="notice" style={{marginBottom:18}}>This demonstration uses sample maize and beans lots labelled Masindi and Kiryandongo to show how independent farm offers can be published for buyers in Kampala. Values are fixtures, not live stock or actual supplier prices.</div>
    {error&&<div className="notice error" role="alert">We couldn't load the Farm catalogue. The published sample data may be temporarily unavailable. <button className="btn ghost" style={{marginLeft:8}} onClick={()=>setRetry(x=>x+1)}>Retry catalogue</button></div>}
    {!data&&!error&&<div className="panel" style={{padding:24}} role="status">Loading the published lot catalogue…</div>}
    {data&&data.lots.length===0&&<div className="notice">There are no available sample lots in this catalogue right now. Check back after the farm publishes another lot.</div>}
    <div className="grid-2">
     {(data?.lots||[]).map(lot=><Card key={lot.id} style={{padding:22}}>
      <div style={{display:"flex",justifyContent:"space-between",gap:12}}><span className="pill">{lot.grade} grade</span><span className="eyebrow">{lot.status}</span></div>
      <h3 style={{fontSize:"1.35rem",margin:"18px 0 4px"}}>{lot.id} · {lot.crop}</h3>
      <p className="muted"><MapPin size={14} style={{verticalAlign:"-2px"}} aria-hidden="true"/> {lot.location} · Harvest {lot.harvestDate}</p>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"end",gap:14}}>
       <div><strong style={{fontSize:"1.2rem"}}>{formatUGX(lot.pricePerTonne)}</strong><div className="eyebrow">per tonne</div></div>
       <strong>{lot.quantityTonnes} tonnes available</strong>
      </div>
     </Card>)}
    </div>
    <div className="notice warning" style={{marginTop:20}}>These are sample lots published for the hackathon walkthrough. Availability is not a real-time or multi-user inventory guarantee.</div>
   </div>
  </section>
  <section className="section" id="process">
   <div className="container grid-2">
    <div><span className="kicker">Farm-owned actions</span><h2 style={{fontSize:"2.5rem",letterSpacing:"-.05em"}}>The farm owns the offer and reservation.</h2><p className="lead">Haysel Farm publishes its own list_lots and reserve_lot actions. A peer can read the public catalogue; a reservation must be authorized and executed on this origin.</p></div>
    <AgentWidget mountId="haysel-farm-agent" title="Ask Haysel Farm"/>
   </div>
  </section>
 </>;
}
