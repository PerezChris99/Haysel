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

    <section id="uganda-context" className="section" style={{paddingTop:28}}>
      <div className="container">
        <div className="panel" style={{padding:28}}>
          <span className="kicker">Built in Uganda · Uganda-first use case</span>
          <div className="grid-2" style={{alignItems:"center",gap:28}}>
            <div>
              <h2 style={{fontSize:"clamp(1.8rem,3.5vw,2.7rem)",letterSpacing:"-.05em",lineHeight:1.05,margin:"10px 0 14px"}}>Masindi and Kiryandongo to Kampala.</h2>
              <p className="lead" style={{margin:0}}>The example is deliberately local: a buyer in Kampala compares a farm-published maize or beans lot with a carrier-published truck quote. The businesses keep their own listings, prices and actions; the buyer's browser connects them only with permission.</p>
            </div>
            <div style={{display:"grid",gap:12}}>
              <div className="pill">MASINDI / KIRYANDONGO → KAMPALA</div>
              <div style={{display:"flex",gap:8,flexWrap:"wrap"}}><span className="pill">UGX pricing</span><span className="pill">Tonnes and truck capacity</span><span className="pill">Independent providers</span></div>
              <p className="muted" style={{fontSize:".83rem",margin:0}}>The locations, lots, vehicles and prices in this walkthrough are fictional demonstration fixtures. They are not live supplier offers or verified route availability.</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section id="how-it-works" className="section">
      <div className="container">
        <div className="section-heading">
          <div><span className="kicker">How it works</span><h2>A harvest deal, coordinated in the open.</h2></div>
          <p className="lead" style={{maxWidth:420}}>Market discovers independent Ugandan farm and carrier sites. Their offers stay with their owners; the buyer sees one comparable deal in UGX.</p>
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
          <p className="lead" style={{maxWidth:410}}>A Uganda-first walkthrough uses sample maize/beans lots from Masindi or Kiryandongo, a sample truck route to Kampala, tonnes and UGX. Peer data is attempted first; local fixtures are clearly labelled if the peers are unavailable.</p>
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
