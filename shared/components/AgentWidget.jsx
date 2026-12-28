import React from "react";
import {useAgentRuntime} from "@shared/hooks/useAgentRuntime.js";

export default function AgentWidget({mountId,title}) {
  const {state,detail,mountRef} = useAgentRuntime();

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
