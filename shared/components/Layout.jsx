import React from "react";
import{Link,NavLink}from"react-router-dom";

export function Layout({config,children}){
 return <>
  <header className="site-header">
   <div className="container site-header-inner">
    <Link to="/" className="brand" aria-label={`Haysel ${config.name} home`}>
     <img className="brand-mark" src="/logo.svg" alt="" aria-hidden="true"/>
     <span>Haysel <span className="brand-section">{config.name}</span></span>
    </Link>
    <nav className="nav" aria-label="Main navigation">
     {config.nav.map(item=><NavLink key={item.href} to={item.href} end={item.href==="/"}>{item.label}</NavLink>)}
    </nav>
    <div className="header-actions"><Link className="btn ghost" to={config.primaryHref}>{config.primaryLabel}</Link></div>
   </div>
  </header>
  <main>{children}</main>
 </>;
}
