import React,{useEffect,useState} from "react";

export default function AgentWidget({mountId,title}){
  const [state,setState]=useState("loading");
  const [detail,setDetail]=useState("");
  useEffect(()=>{
    let live=true;
    const runtimePath="/runtime/index.js";
    import(/* @vite-ignore */ runtimePath)
      .then(({boot})=>boot(`#${mountId}`))
      .then(()=>{if(live)setState("ready");})
      .catch(error=>{
        if(live){
          setState("error");
          setDetail(error?.message||"Agent runtime could not start.");
        }
      });
    return()=>{live=false;};
  },[mountId]);
  return <section className="panel" style={{padding:22}}>
    <div style={{display:"flex",justifyContent:"space-between",gap:12,alignItems:"center",flexWrap:"wrap"}}>
      <div><span className="kicker">Published agent</span><h3 style={{margin:"7px 0",fontSize:"1.3rem"}}>{title}</h3></div>
      <span className="pill">{state==="ready"?"Runtime ready":state==="error"?"Setup issue":"Loading runtime"}</span>
    </div>
    <p className="muted" style={{fontSize:".88rem"}}>Use your own supported inference provider key in browser settings. No key is stored in this website's source.</p>
    {state==="error"&&<div className="notice error">{detail}. The public catalogue remains available above.</div>}
    <div id={mountId} style={{minHeight:190}}>{state==="loading"&&<p className="muted">Loading the official browser agent…</p>}</div>
  </section>;
}
