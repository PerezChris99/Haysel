import React,{useEffect,useState} from "react";

export default function AgentAssistant(){
  const [state,setState]=useState("loading");
  const [detail,setDetail]=useState("");
  useEffect(()=>{
    let active=true;
    import(/* @vite-ignore */ "/runtime/index.js")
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
  return <section className="agent-widget" aria-labelledby="haysel-agent-title">
    <div className="agent-widget-head">
      <div><span className="kicker">Browser agent</span><h3 id="haysel-agent-title">Ask Haysel Market</h3></div>
      <span className={`agent-state agent-state--${state}`} role="status">
        <span className="agent-state-dot" aria-hidden="true"/>
        {state==="ready"?"Runtime ready":state==="error"?"Setup issue":"Loading runtime"}
      </span>
    </div>
    <p className="agent-intro">The conversational path uses your own provider key. It stays in this browser and is not sent to peer sites.</p>
    {state==="error"&&<div className="notice error" role="alert">{detail}. The guided demo remains available above.</div>}
    <div id="haysel-agent" className="agent-mount" aria-label="Haysel Market live agent">
      {state==="loading"&&<p className="muted">Loading the browser agent…</p>}
    </div>
  </section>;
}
