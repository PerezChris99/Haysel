import React,{useEffect,useRef,useState} from "react";

export default function AgentAssistant(){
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

    // The nsDeploy runtime imperatively renders inside this element. It must
    // remain an empty React boundary for the lifetime of the agent instance.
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
    <p className="agent-intro">Provider profiles are saved in this browser's local storage. Your key is sent directly to your selected model provider, not to Farm or Haul. Use a trusted device and remove saved profiles when finished.</p>
    {state==="loading"&&<p className="muted" role="status">Loading the browser agent…</p>}
    {state==="error"&&<div className="notice error" role="alert">{detail}. The guided demo remains available above.</div>}
    <div ref={mountRef} id="haysel-agent" className="agent-mount" aria-label="Haysel Market live agent"/>
  </section>;
}
