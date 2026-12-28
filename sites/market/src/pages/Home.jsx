import React from "react";
import {ArrowRight} from "lucide-react";
import {ParallaxHero} from "@shared/components/ParallaxHero.jsx";
import GuidedDemo from "./GuidedDemo.jsx";
import AgentAssistant from "../components/AgentAssistant.jsx";
import {siteConfig} from "../site.js";

export default function Home(){
  return <>
    <ParallaxHero config={siteConfig} aside={
      <div>
        <span className="hero-fact-label">Illustrative buyer request</span>
        <div className="hero-fact-route"><span>MASINDI</span><span aria-hidden="true">→</span><span>KAMPALA</span></div>
        <span className="hero-fact-detail">Maize · 2 tonnes · sample costs in UGX</span>
      </div>
    }>
      <span className="kicker">{siteConfig.heroBadge}</span>
      <h1 className="display-title">{siteConfig.heroTitle}</h1>
      <p className="lead">{siteConfig.heroDescription}</p>
      <div className="hero-bottom">
        <a className="btn" href="#guided-demo">Build a buyer request <ArrowRight size={16} aria-hidden="true"/></a>
        <a className="btn ghost" href="#how-it-works">See the workflow</a>
      </div>
    </ParallaxHero>

    <section id="uganda-context" className="section market-context">
      <div className="container context-layout">
        <div>
          <span className="kicker">A local example, not a claimed partnership</span>
          <h2>Start with a harvest moving from Masindi or Kiryandongo to Kampala.</h2>
          <p className="lead">A buyer compares the farm's own crop offer with the carrier's own route quote. Each provider keeps its catalogue and decision-making on its own website. Haysel Market brings the information together before the buyer decides what to do.</p>
        </div>
        <div className="context-route">
          <span className="context-route-label">Example movement</span>
          <strong>Western Uganda <span aria-hidden="true">→</span> Kampala</strong>
          <small>Illustrative route · not a live dispatch estimate</small>
          <div className="context-tags">
            <span className="pill">Maize and beans</span>
            <span className="pill">Metric tonnes</span>
            <span className="pill">UGX pricing</span>
          </div>
        </div>
      </div>
    </section>

    <section id="how-it-works" className="section">
      <div className="container">
        <div className="section-heading">
          <div><span className="kicker">Independent providers</span><h2>Three sites. Separate control over every offer.</h2></div>
          <p className="lead" style={{maxWidth:420}}>The buyer sees a joined-up comparison, but no provider hands over ownership of its listings or actions.</p>
        </div>
        <ol className="workflow">
          <li className="workflow-step">
            <span className="workflow-step-index">01 / FARM</span>
            <h3>Read the harvest offer</h3>
            <p>Crop, grade, origin, quantity and unit price come from the farm's published catalogue.</p>
            <a href="https://hayselfarm.pages.dev/">Open Haysel Farm</a>
          </li>
          <li className="workflow-step">
            <span className="workflow-step-index">02 / HAULAGE</span>
            <h3>Match the journey</h3>
            <p>Route, capacity, availability and trip price come from the carrier's published catalogue.</p>
            <a href="https://hayselhaul.pages.dev/">Open Haysel Haul</a>
          </li>
          <li className="workflow-step">
            <span className="workflow-step-index">03 / BUYER</span>
            <h3>Review before acting</h3>
            <p>Produce cost and transport cost are shown separately. Provider-owned actions require their own confirmation.</p>
            <a href="#guided-demo">Build a request</a>
          </li>
        </ol>
      </div>
    </section>

    <section id="guided-demo" className="section">
      <div className="container">
        <div className="section-heading">
          <div><span className="kicker">Guided example · no provider key needed</span><h2>Test a buyer request.</h2></div>
          <p className="lead" style={{maxWidth:430}}>Choose a crop, quantity, delivery point and deadline. The example reads the published Farm and Haul snapshots first; any local fallback is labelled as sample data.</p>
        </div>
        <GuidedDemo/>
      </div>
    </section>

    <section id="about" className="section">
      <div className="container owner-section">
        <div className="owner-copy">
          <span className="kicker">Optional conversational route</span>
          <h2>Ask the network, then inspect the evidence.</h2>
          <p className="lead">Market can discover the Farm and Haul agents with your consent. Their responses are separate from Market's own state. Your inference key stays in this browser and is not forwarded to peer sites.</p>
          <p className="muted">The agent is an optional interface. The guided request above remains usable without an API key.</p>
        </div>
        <AgentAssistant/>
      </div>
    </section>

    <section className="section" style={{paddingTop:0}}>
      <div className="container">
        <div className="notice warning"><strong>Demonstration boundary:</strong> catalogue values and browser-local receipts are not authoritative inventory, binding quotes or confirmed bookings. Do not use them to arrange a real shipment.</div>
      </div>
    </section>
  </>;
}
