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
  fetch("/peer-data/lots.json",{signal:controller.signal,headers:{Accept:"application/json"}})
   .then(response=>{if(!response.ok)throw new Error("CATALOGUE_UNAVAILABLE");return response.json();})
   .then(value=>{if(!value||!Array.isArray(value.lots))throw new Error("CATALOGUE_INVALID");setData(value);})
   .catch(reason=>{if(reason?.name!=="AbortError")setError(true);});
  return()=>controller.abort();
 },[retry]);
 return <>
  <ParallaxHero config={siteConfig} aside={
   <div>
    <span className="hero-fact-label">Illustrative lot</span>
    <strong className="hero-fact-title">Maize · Grade A</strong>
    <span className="hero-fact-detail">Masindi · 2.5 tonnes · sample listing</span>
   </div>
  }>
   <span className="kicker">{siteConfig.heroBadge}</span>
   <h1 className="display-title">{siteConfig.heroTitle}</h1>
   <p className="lead">{siteConfig.heroDescription}</p>
   <div className="hero-bottom">
    <a className="btn" href="#lots">Browse harvest lots <ArrowRight size={16} aria-hidden="true"/></a>
    <a className="btn ghost" href="https://87e87158.haysel.pages.dev/#guided-demo">View buyer workflow <ArrowRight size={16} aria-hidden="true"/></a>
   </div>
  </ParallaxHero>

  <section className="section" id="lots">
   <div className="container">
    <div className="section-heading">
     <div><span className="kicker">Farm catalogue · example listings</span><h2>Harvest lots available for buyer review.</h2></div>
     <span className="pill">Demo fixtures · UGX</span>
    </div>
    <p className="sample-note">Masindi and Kiryandongo are used as example growing areas. Every lot, quantity and price shown here is fictional sample data; this page does not represent live supplier inventory.</p>
    {error&&<div className="notice error" role="alert">The published Farm catalogue could not be loaded. <button className="btn ghost" style={{marginLeft:8}} onClick={()=>setRetry(x=>x+1)}>Retry</button></div>}
    {!data&&!error&&<div className="catalogue-empty" role="status">Loading the published harvest lots…</div>}
    {data&&data.lots.length===0&&<div className="catalogue-empty">No sample lots are currently listed.</div>}
    <div className="catalogue-grid">
     {(data?.lots||[]).map(lot=><article className="offer-card offer-card--lot" key={lot.id}>
      <div className="offer-top">
       <span className="offer-tag">{lot.grade} grade</span>
       <span className="offer-state">{lot.status}</span>
      </div>
      <h3 className="offer-title">{lot.crop} <span className="muted">/ {lot.id}</span></h3>
      <p className="offer-route"><MapPin size={14} aria-hidden="true"/> {lot.location} · Harvest {lot.harvestDate}</p>
      <div className="offer-bottom">
       <div className="offer-price"><strong>{formatUGX(lot.pricePerTonne)}</strong><small>per tonne</small></div>
       <div className="offer-quantity">{lot.quantityTonnes} tonnes<br/>listed</div>
      </div>
     </article>)}
    </div>
    <div className="notice warning catalogue-warning">A published sample listing is not a real-time availability guarantee. A real farm would verify stock, grade and final terms before accepting an order.</div>
   </div>
  </section>

  <section className="section process-section" id="process">
   <div className="container">
    <div className="section-heading">
     <div><span className="kicker">How a farm offer moves</span><h2>From harvest details to a buyer-reviewed lot.</h2></div>
     <p className="lead" style={{maxWidth:420}}>The farm remains the source of truth for its listing. Haysel makes the published details easier for buyers and their agents to read.</p>
    </div>
    <ol className="workflow">
     <li className="workflow-step"><span className="workflow-step-index">01 / PREPARE</span><h3>Describe the lot</h3><p>Record crop, grade, origin, quantity, harvest date and an asking price in UGX.</p></li>
     <li className="workflow-step"><span className="workflow-step-index">02 / PUBLISH</span><h3>Keep the offer on your site</h3><p>Buyers discover the listing from this Farm catalogue, not from a central marketplace copy.</p></li>
     <li className="workflow-step"><span className="workflow-step-index">03 / REVIEW</span><h3>Approve each reservation</h3><p>The owner-origin agent rechecks the latest version and price, then asks for explicit confirmation.</p></li>
    </ol>
   </div>
  </section>

  <section className="section" id="agent">
   <div className="container owner-section">
    <div className="owner-copy">
     <span className="kicker">Farm-owned listing actions</span>
     <h2>Keep the offer under the farm's control.</h2>
     <p className="lead">The Farm agent can read the published lot catalogue and prepare a reservation proposal. The browser runtime asks the visitor to review it before this site's action is executed.</p>
     <p className="muted">Reservations in this static demonstration are browser-local. They are not a shared farm inventory ledger.</p>
    </div>
    <AgentWidget mountId="haysel-farm-agent" title="Ask Haysel Farm"/>
   </div>
  </section>
 </>;
}
