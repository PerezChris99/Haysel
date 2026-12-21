import React from "react";

export function Layout({config,children}){
 return <>
  <header className="site-header">
   <div className="container site-header-inner">
    <a href="/" className="brand" aria-label={`Haysel ${config.name} home`}>
     <img className="brand-mark" src="/logo.svg" alt="" aria-hidden="true"/>
     <span>Haysel <span className="brand-section">{config.name}</span></span>
    </a>
    <nav className="nav" aria-label="Main navigation">
     {config.nav.map(item=><a key={item.href} href={item.href}>{item.label}</a>)}
    </nav>
    <div className="header-actions"><a className="btn ghost" href={config.primaryHref}>{config.primaryLabel}</a></div>
   </div>
  </header>
  <main>{children}</main>
 </>;
}
