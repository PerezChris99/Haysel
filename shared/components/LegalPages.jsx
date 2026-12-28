import React from "react";
import {Link} from "react-router-dom";
import {legalPages} from "./legalContent.js";

export function LegalPage({page}) {
  const data = legalPages[page];
  if (!data) {
    return <div className="container route-page">
      <span className="kicker">Haysel information</span>
      <h1>Page not found</h1>
      <p>This information page is not available.</p>
      <p><Link to="/" style={{textDecoration:"underline"}}>Return home</Link></p>
    </div>;
  }
  return <div className="container route-page">
    <span className="kicker">Haysel information</span>
    <h1>{data.title}</h1>
    <div className="eyebrow">Reviewed December 2026</div>
    {data.sections.map(([heading,body])=><section key={heading} style={{marginTop:28,maxWidth:820}}>
      <h2 style={{fontSize:"1.14rem"}}>{heading}</h2>
      <p>{body}</p>
    </section>)}
    <p><Link to="/" style={{textDecoration:"underline"}}>Return home</Link></p>
  </div>;
}
