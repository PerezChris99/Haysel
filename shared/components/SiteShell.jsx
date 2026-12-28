import React,{useEffect} from "react";
import {BrowserRouter,Routes,Route,useLocation} from "react-router-dom";
import {Layout} from "./Layout.jsx";
import {Footer} from "./Footer.jsx";
import {LegalPage} from "./LegalPages.jsx";
function ScrollReset(){
 const{pathname,hash}=useLocation();
 useEffect(()=>{
  let firstFrame=0;
  let secondFrame=0;
  if(hash){
   const targetId=decodeURIComponent(hash.slice(1));
   firstFrame=window.requestAnimationFrame(()=>{
    secondFrame=window.requestAnimationFrame(()=>{
     document.getElementById(targetId)?.scrollIntoView({behavior:"auto",block:"start"});
    });
   });
  }else{
   window.scrollTo({top:0,behavior:"auto"});
  }
  return()=>{
   if(firstFrame)window.cancelAnimationFrame(firstFrame);
   if(secondFrame)window.cancelAnimationFrame(secondFrame);
  };
 },[pathname,hash]);
 return null;
}
function NotFound(){return <div className="container route-page"><span className="kicker">404 · Not found</span><h1>That page is not here.</h1><p>Check the address or return to Haysel home.</p><a className="btn" href="/">Back home</a></div>;}
function Routed({config,Home}){return <><ScrollReset/><Layout config={config}><Routes><Route path="/" element={<Home/>}/><Route path="/privacy" element={<LegalPage page="privacy"/>}/><Route path="/terms" element={<LegalPage page="terms"/>}/><Route path="/cookies" element={<LegalPage page="cookies"/>}/><Route path="/contact" element={<LegalPage page="contact"/>}/><Route path="*" element={<NotFound/>}/></Routes></Layout><Footer config={config}/></>;}
export function SiteShell({config,Home}){return <BrowserRouter><Routed config={config} Home={Home}/></BrowserRouter>;}
