import React,{useEffect,useState} from "react";

export default function AgentWidget({mountId,title}){
  const [state,setState]=useState("loading");
  const [detail,setDetail]=useState("");
  useEffect(()=>{
    let live=true;
    import(/* @vite-ignore */ "/runtime/index.js")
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
  return <section className="agent-widget" aria-labelledby={`${mountId}-title`}>
    <div className="agent-widget-head">
      <div>
        <span className="kicker">Published browser agent</span>
        <h3 id={`${mountId}-title`}>{title}</h3>
      </div>
      <span className={`agent-state agent-state--${state}`} role="status">
        <span className="agent-state-dot" aria-hidden="true"/>
        {state==="ready"?"Runtime ready":state==="error"?"Setup issue":"Loading runtime"}
      </span>
    </div>
    <p className="agent-intro">Use your own supported inference provider key in browser settings. The key is not stored in this site's source.</p>
    {state==="error"&&<div className="notice error" role="alert">{detail}. The public catalogue remains available above.</div>}
    <div id={mountId} className="agent-mount" aria-label={title}>
      {state==="loading"&&<p className="muted">Loading the browser agent…</p>}
    </div>
  </section>;
}
