import React,{useEffect,useState} from "react";

export default function AgentAssistant(){
  const [state,setState]=useState("loading");
  const [detail,setDetail]=useState("");
  useEffect(()=>{
    let active=true;
    const runtimePath="/runtime/index.js";
    import(/* @vite-ignore */ runtimePath)
      .then(({boot})=>boot("#haysel-agent"))
      .then(()=>{if(active)setState("ready");})
      .catch(error=>{
        if(active){
          setState("error");
          setDetail(error?.message||"The browser agent runtime could not start.");
        }
      });
    return()=>{active=false;};
  },[]);
  return <section className="panel" style={{padding:22}}>
    <div style={{display:"flex",justifyContent:"space-between",gap:12,alignItems:"center",flexWrap:"wrap"}}>
      <div><span className="kicker">Live agent</span><h3 style={{margin:"7px 0",fontSize:"1.35rem"}}>Ask Haysel Market</h3></div>
      <span className="pill"><span className="dot" style={{background:state==="ready"?"#15803d":state==="error"?"#dc2626":"#d97706"}}/>{state==="ready"?"Runtime ready":state==="error"?"Setup issue":"Loading runtime"}</span>
    </div>
    <p className="muted" style={{fontSize:".88rem"}}>The conversational path uses your own provider key. The key stays in this browser and is not sent to peer sites.</p>
    {state==="error"&&<div className="notice error">{detail} The guided demo remains available above.</div>}
    <div id="haysel-agent" aria-label="Haysel live agent interface" style={{minHeight:180}}>{state==="loading"&&<p className="muted">Loading the official browser agent…</p>}</div>
  </section>;
}
