import React from "react";
import {Link} from "react-router-dom";

const pages={
  privacy:{
    title:"Privacy policy",
    sections:[
      ["What this site handles","Haysel is a demonstration of independent agentic websites. The guided demo uses sample catalogue data and browser-local demonstration state. This static build does not send reservation records to a Haysel-operated central server."],
      ["AI provider and peer sites","When you use the live assistant, messages and relevant public catalogue information are sent to the inference provider selected in the browser. A peer site's public agent network is fetched only after the runtime's consent flow. Do not put personal or confidential information in a peer request."],
      ["Credentials","A provider key is entered in the browser runtime settings and is not embedded in public files. Never share your key with another visitor or enter it into a chat message."],
      ["Retention","A static deployment has no operator-side account or analytics database by default. Browser-local demo data remains in your browser until site storage is cleared."]
    ]
  },
  terms:{
    title:"Terms of use",
    sections:[
      ["Demonstration only","The sample lots, truck availability, prices and dates are illustrative demonstration data. They are not a binding offer, inventory guarantee, transport commitment or financial quote."],
      ["No real booking","A browser-local demo receipt does not reserve stock or transport for other visitors. Do not rely on a demonstration state to arrange a real harvest or shipment."],
      ["External services","Live agent requests may contact third-party inference providers and peer websites after consent. Their terms, privacy notices and availability apply separately."],
      ["Availability","The sites are supplied as-is for evaluation of the Open Agentic Web concept. A production transaction requires verified owner-operated systems and human review."]
    ]
  },
  cookies:{
    title:"Cookie policy",
    sections:[
      ["Essential browser storage","The agent runtime may use origin-scoped browser storage for visitor-selected model settings and saved BYOK profiles. You can remove saved settings using the runtime's settings interface."],
      ["Guided demo storage","The guided demo may use localStorage to retain local demonstration state. This data is not shared across browsers or visitors."],
      ["No advertising cookies","This starter application does not include advertising trackers or third-party analytics by default."],
      ["Your choice","Clear site data in your browser to remove local demonstration state and stored preferences."]
    ]
  },
  contact:{
    title:"Contact",
    sections:[
      ["Operator","Haysel is a hackathon project. This demonstration does not assert a named operating business, verified phone number or service address."],
      ["For real transactions","Do not use this demonstration as a booking channel. Contact the farm or carrier through independently verified business channels before arranging a real transaction."]
    ]
  }
};

export function LegalPage({page}){
  const data=pages[page];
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
