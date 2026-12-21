import React from "react";
import {Link,NavLink} from "react-router-dom";
export function Layout({config,children}) {
  return <>
    <header className="site-header">
      <div className="container site-header-inner">
        <Link to="/" className="brand" aria-label={`Haysel ${config.name} home`}>
          <span className="brand-mark">✳</span>
          <span>Haysel <span style={{fontWeight:500,color:"#7b8490"}}>{config.name}</span></span>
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
