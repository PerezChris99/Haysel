import React,{useEffect,useRef,useState} from "react";

export default function AgentWidget({mountId,title}){
  const [state,setState]=useState("loading");
  const [detail,setDetail]=useState("");
  const mountRef=useRef(null);
  const bootPromiseRef=useRef(null);

  useEffect(()=>{
    let active=true;
    const mount=mountRef.current;

    if(!mount){
      setState("error");
      setDetail("Agent mount element is unavailable.");
      return()=>{active=false;};
    }

    // The nsDeploy runtime owns every descendant of this mount node. Keep it
    // empty in React so runtime DOM updates can never race React reconciliation.
    if(!bootPromiseRef.current){
      bootPromiseRef.current=import(/* @vite-ignore */ "/runtime/index.js")
        .then(({boot})=>{
          if(typeof boot!=="function")throw new Error("Agent runtime does not export boot().");
          return boot(mount);
        });
    }

    bootPromiseRef.current
      .then(()=>{if(active)setState("ready");})
      .catch(error=>{
        if(active){
          setState("error");
          setDetail(error?.message||"Agent runtime could not start.");
        }
      });

    return()=>{active=false;};
  },[]);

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
    <p className="agent-intro">Provider profiles are saved in this browser's local storage. Your key is sent directly to the selected model provider, not to peer sites. Use a trusted device and remove saved profiles when finished.</p>
    {state==="loading"&&<p className="muted" role="status">Loading the browser agent…</p>}
    {state==="error"&&<div className="notice error" role="alert">{detail}. The public catalogue remains available above.</div>}
    <div ref={mountRef} id={mountId} className="agent-mount" aria-label={title}/>
  </section>;
}
