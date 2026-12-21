import React from "react";
import {ArrowRight,Handshake,Sprout,Truck} from "lucide-react";
import {ParallaxHero} from "@shared/components/ParallaxHero.jsx";
import {Grid} from "@shared/components/Grid.jsx";
import GuidedDemo from "./GuidedDemo.jsx";
import AgentAssistant from "../components/AgentAssistant.jsx";
import {siteConfig} from "../site.js";

export default function Home(){
  return <>
    <ParallaxHero config={siteConfig}>
      <span className="kicker">{siteConfig.heroBadge}</span>
      <h1 className="display-title">{siteConfig.heroTitle}</h1>
      <p className="lead">{siteConfig.heroDescription}</p>
      <div className="hero-bottom">
        <a className="btn" href="#guided-demo">Run the Haysel deal <ArrowRight size={17} aria-hidden="true"/></a>
        <a className="btn ghost" href="#how-it-works">See how it works</a>
        <div className="hero-stat"><strong>3</strong><span>independent sites<br/>one connected workflow</span></div>
      </div>
    </ParallaxHero>

    <section id="how-it-works" className="section">
      <div className="container">
        <div className="section-heading">
          <div><span className="kicker">How it works</span><h2>A harvest deal, coordinated in the open.</h2></div>
          <p className="lead" style={{maxWidth:420}}>Market discovers two independent peers. Their facts stay with their owners; the buyer sees one comparable offer.</p>
        </div>
        <Grid columns={3}>
          <article className="panel feature-card">
            <div className="feature-icon"><Sprout size={22} aria-hidden="true"/></div>
            <h3>Farm publishes a lot</h3>
            <p>Crop, quantity, grade, origin and unit price come from the farm site's published catalogue.</p>
            <p style={{marginTop:16}}><a className="muted" href="https://haysel-farm.pages.dev">Visit Haysel Farm ↗</a></p>
          </article>
          <article className="panel feature-card">
            <div className="feature-icon"><Truck size={22} aria-hidden="true"/></div>
            <h3>Haul quotes a route</h3>
            <p>Capacity, route, availability and trip price come from the carrier's own published catalogue.</p>
            <p style={{marginTop:16}}><a className="muted" href="https://haysel-haul.pages.dev">Visit Haysel Haul ↗</a></p>
          </article>
          <article className="panel feature-card">
            <div className="feature-icon"><Handshake size={22} aria-hidden="true"/></div>
            <h3>Buyer reviews a deal</h3>
            <p>The combined cost and its components are shown before a visitor authorizes any action.</p>
          </article>
        </Grid>
      </div>
    </section>

    <section id="guided-demo" className="section" style={{paddingTop:30}}>
      <div className="container">
        <div className="section-heading">
          <div><span className="kicker">Guided demo · no API key</span><h2>Run the Haysel deal.</h2></div>
          <p className="lead" style={{maxWidth:410}}>A deterministic walkthrough uses peer data when available and a clearly labelled local snapshot for judge demonstrations when the peers have not yet been deployed.</p>
        </div>
        <GuidedDemo/>
      </div>
    </section>

    <section id="about" className="section">
      <div className="container grid-2">
        <div>
          <span className="kicker">Live agent · bring your own key</span>
          <h2 style={{fontSize:"clamp(2rem,4vw,3.2rem)",letterSpacing:"-.055em",lineHeight:1.05}}>Ask the network in plain language.</h2>
          <p className="lead">The live agent composes remote networks in the browser. Third-party contact requires consent, and the inference credential stays with the visitor's browser runtime.</p>
        </div>
        <AgentAssistant/>
      </div>
    </section>

    <section className="section" style={{paddingTop:0}}>
      <div className="container">
        <div className="notice warning"><strong>Demo boundary:</strong> sample catalogues and browser-local receipts are not authoritative multi-user stock or confirmed transport bookings. Do not use these values to arrange a real shipment.</div>
      </div>
    </section>
  </>;
}
