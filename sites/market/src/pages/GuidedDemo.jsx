import React,{useState}from"react";
import{loadPeerOffers,loadDemoSnapshot}from"../services/peerClient.js";
import{recordDemoReceipt}from"../services/demoReceipt.js";
import DealCard from"../components/DealCard.jsx";
import ConsentDialog from"../components/ConsentDialog.jsx";
import{useMarketStore}from"../store/useMarketStore.js";
import{Button}from"@shared/components/Button.jsx";
const initial={crop:"maize",quantity:2,destination:"Kampala",deadline:"2027-01-15"};
export default function GuidedDemo(){
 const[form,setForm]=useState(initial);
 const[confirmOpen,setConfirmOpen]=useState(false);
 const[busy,setBusy]=useState(false);
 const[receipt,setReceipt]=useState(null);
 const[demoSource,setDemoSource]=useState(null);
 const{offers,deal,status,error,setRequest,setOffers,setDeal,setStatus,setError}=useMarketStore();
 const set=e=>setForm(s=>({...s,[e.target.name]:e.target.type==="number"?Number(e.target.value):e.target.value}));
 const ready=Number.isFinite(form.quantity)&&form.quantity>0&&form.quantity<=100&&form.crop.trim()&&form.destination.trim()&&form.deadline;
 async function run(){
  if(!ready)return;
  setStatus("loading");setReceipt(null);setDemoSource(null);setRequest(form);
  try{
   let data;
   try{data=await loadPeerOffers(form);}
   catch(peerError){
    if(peerError?.demoFallbackAllowed!==true)throw peerError;
    data=await loadDemoSnapshot(form);
    setDemoSource(peerError?.message||"Published peer snapshots were unavailable.");
   }
   setOffers(data.offers);
   if(!data.offers.length){
    setDeal(null);
    setError(data.sourceMode==="local_demo_snapshot"?"The local demo snapshot has no matching lot-and-truck combination for these request details.":"Published Farm and Haul catalogue snapshots were retrieved, but no matching lot-and-truck combination satisfies crop, quantity, route and delivery date.");
    return;
   }
   setDeal(data.offers[0]);setStatus("success");
  }catch(err){setError(`Could not load published peer catalogue snapshots or the local judge-demo snapshot. ${err?.message||"Check the deployment and retry."}`);}
 }
 function confirm(){
  if(!deal||busy)return;
  setBusy(true);
  try{const result=recordDemoReceipt(deal);setReceipt(result);setConfirmOpen(false);}
  catch{setError("The browser could not save the demo receipt. Check storage permissions and try again.");}
  finally{setBusy(false);}
 }
 return <div className="grid-2" style={{alignItems:"start"}}>
  <div className="panel" style={{padding:24}}>
   <div style={{display:"flex",justifyContent:"space-between",gap:12,alignItems:"center"}}><div><span className="kicker">Buyer request</span><h3 style={{fontSize:"1.25rem",margin:"8px 0 18px"}}>What do you need delivered?</h3></div><span className="pill">No key needed</span></div>
   <form onSubmit={e=>{e.preventDefault();run();}}>
    <div className="form-field"><label htmlFor="crop">Crop</label><select id="crop" name="crop" value={form.crop} onChange={set}><option value="maize">Maize</option><option value="beans">Beans</option><option value="rice">Rice</option></select></div>
    <div className="grid-2"><div className="form-field"><label htmlFor="quantity">Quantity (tonnes)</label><input id="quantity" name="quantity" type="number" min="0.1" max="100" step="0.001" value={form.quantity} onChange={set}/></div><div className="form-field"><label htmlFor="destination">Destination</label><input id="destination" name="destination" value={form.destination} maxLength="80" onChange={set}/></div></div>
    <div className="form-field"><label htmlFor="deadline">Deliver by</label><input id="deadline" name="deadline" type="date" value={form.deadline} onChange={set}/></div>
    <Button type="submit" disabled={!ready||status==="loading"}>{status==="loading"?"Reading catalogues…":"Run the Haysel deal →"}</Button>
    <p className="muted" style={{fontSize:".78rem",marginBottom:0}}>No inference request is made. This Uganda example uses fictional sample offers in UGX; peer reads are attempted first, then a clearly labelled local snapshot if the peers are unavailable.</p>
   </form>
  </div>
  <div style={{display:"grid",gap:16}}>
   {status==="idle"&&<div className="panel" style={{padding:25,minHeight:260}}><span className="kicker">Deal workspace</span><h3 style={{fontSize:"1.35rem"}}>Your offer will appear here.</h3><p className="muted">The demo ranks complete lot-and-truck combinations by combined cost. Every amount and status comes from either published Farm and Haul catalogue snapshots or the clearly labelled local sample snapshot.</p><div className="pill">Farm catalogue · Haulage catalogue</div></div>}
   {status==="loading"&&<div className="panel" style={{padding:25}}><span className="kicker">Connecting</span><h3>Reading independent offers…</h3><p className="muted">The guided demo tries the Farm and Haul public catalogues first. If either is not deployed yet, it uses the local demonstration snapshot and labels the source.</p></div>}
   {status==="error"&&<div className="notice error" role="alert">{error}<div style={{marginTop:12}}><Button variant="ghost" onClick={run}>Retry</Button></div></div>}
   {status==="success"&&deal&&<>
    {demoSource?<div className="notice warning"><strong>Local guided-demo snapshot.</strong> Published peer snapshots were unavailable: {demoSource}. The deal below is demonstration data and does not prove cross-origin peer connectivity.</div>:<div className="notice">Published Farm and Haul catalogue snapshots were retrieved. Received {offers.length} matching combination{offers.length===1?"":"s"}; the lowest complete total is shown first.</div>}
    <DealCard deal={deal} onConfirm={()=>setConfirmOpen(true)} confirmed={Boolean(receipt)}/>
    {receipt&&<div className="notice"><strong>Demo receipt recorded</strong><br/>Reference {receipt.id}<br/>Browser-local demonstration state only; no real inventory or carrier was reserved.</div>}
   </>}
   <ConsentDialog open={confirmOpen} deal={deal} onCancel={()=>setConfirmOpen(false)} onConfirm={confirm} busy={busy}/>
  </div>
 </div>;
}
