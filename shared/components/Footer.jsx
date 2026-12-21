import React from "react";
import{Link}from"react-router-dom";

export function Footer({config}){
 return <footer className="site-footer">
  <div className="container footer-inner">
   <div className="footer-intro">
    <div className="brand"><img className="brand-mark" src="/logo.svg" alt="" aria-hidden="true"/><span>Haysel {config.name}</span></div>
    <p className="muted">{config.footerNote}</p>
   </div>
   <div>
    <div className="eyebrow">Explore this site</div>
    <div className="footer-links">{config.nav.map(item=><Link key={item.href} to={item.href}>{item.label}</Link>)}</div>
   </div>
   <div>
    <div className="eyebrow">Information</div>
    <div className="footer-links"><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link><Link to="/cookies">Cookies</Link><Link to="/contact">Contact</Link></div>
   </div>
   <div>
    <div className="eyebrow">Haysel network</div>
    <div className="footer-links">
     <a href="https://87e87158.haysel.pages.dev/" target="_blank" rel="noreferrer">Market</a>
     <a href="https://hayselfarm.pages.dev/" target="_blank" rel="noreferrer">Farm</a>
     <a href="https://hayselhaul.pages.dev/" target="_blank" rel="noreferrer">Haul</a>
    </div>
   </div>
  </div>
  <div className="container footer-bottom">
   <span>© {new Date().getFullYear()} Haysel · Open Agentic Web</span>
   <span>Independent sites · explicit permission · provider-owned actions</span>
  </div>
 </footer>;
}
