import {readFile,access,readdir} from "node:fs/promises";
import {resolve,dirname} from "node:path";
import {fileURLToPath} from "node:url";

const root=resolve(dirname(fileURLToPath(import.meta.url)),"..");
const siteNames=["market","farm","haul"];
const errors=[];
async function read(path){return readFile(resolve(root,path),"utf8");}
async function exists(path){try{await access(resolve(root,path));return true;}catch{return false;}}
function check(ok,message){if(!ok)errors.push(message);}
function parseJson(raw,path){try{return JSON.parse(raw);}catch(error){errors.push(`${path}: invalid JSON: ${error.message}`);return null;}}
for(const site of siteNames){
  const base=`sites/${site}/public`;
  const manifestPath=`${base}/agent-manifest.json`;
  const manifest=parseJson(await read(manifestPath),manifestPath);
  if(!manifest)continue;
  check(manifest.spec_version==="0.2",`${site}: manifest must declare the judging-period MVP 0.2 baseline`);
  check(Array.isArray(manifest.networks)&&manifest.networks.length===1,`${site}: must publish exactly one network`);
  const entry=manifest.networks?.[0];
  if(!entry)continue;
  const networkName=entry.name;
  const networkPath=`${base}/${networkName}.network.json`;
  check(entry.hocon===`./${networkName}.network.json`,`${site}: manifest network path does not match the network name`);
  const network=parseJson(await read(networkPath),networkPath);
  const links=parseJson(await read(`${base}/links.json`),`${base}/links.json`);
  const discovery=parseJson(await read(`${base}/.well-known/nsdeploy.json`),`${base}/.well-known/nsdeploy.json`);
  const bridgePath=`${base}/bridge/agent-manifest.json`;
  const bridgeManifest=parseJson(await read(bridgePath),bridgePath);
  const actionNames=manifest.actions?.agentTools||[];
  check(manifest.actions?.version===1,`${site}: action protocol version must be 1`);
  check(manifest.actions?.module==="./site-actions.js",`${site}: actions.module must point to site-actions.js`);
  check(manifest.actions?.bridge==="./bridge/action-bridge.html",`${site}: actions.bridge must point to the owning-origin bridge`);
  for(const path of ["site-actions.js","bridge/action-bridge.html",".nojekyll","_headers"]){
    check(await exists(`${base}/${path}`),`${site}: missing ${path}`);
  }
  const actionSource=await read(`${base}/site-actions.js`);
  const bridgeHtml=await read(`${base}/bridge/action-bridge.html`);
  check(bridgeHtml.includes('../runtime/action-bridge.js'),`${site}: bridge page must load the official runtime action-bridge.js`);
  check(bridgeManifest?.networks?.some(n=>n.name===networkName),`${site}: bridge manifest must declare the same network name`);
  if(bridgeManifest?.actions){
    check(bridgeManifest.actions.version===1,`${site}: bridge action protocol version must be 1`);
    check(bridgeManifest.actions.module==="./bridge-actions.js",`${site}: bridge actions module must be ./bridge-actions.js`);
    check(await exists(`${base}/bridge/bridge-actions.js`),`${site}: bridge manifest names a missing bridge-actions.js`);
    const bridgeActions=await read(`${base}/bridge/bridge-actions.js`);
    check(bridgeActions.includes("registerActions"),`${site}: bridge module must export registerActions`);
  }else{
    check(site==="market",`${site}: remote peer action bridge is not configured`);
  }
  check(Array.isArray(actionNames)&&actionNames.length>0,`${site}: manifest has no agentTools`);
  for(const name of actionNames){
    check(actionSource.includes(`name:"${name}"`),`${site}: site-actions.js does not register ${name}`);
    check(network?.tools?.some(agent=>(agent.tools||[]).includes(`website_${name}`)),`${site}: no network agent declares website_${name}`);
  }
  check(manifest.peer_policy?.mode==="closed",`${site}: peer policy must be closed`);
  check(Array.isArray(manifest.allowed_peers),`${site}: allowed_peers must be an array`);
  check(discovery?.protocol==="nsdeploy-link/v1",`${site}: discovery protocol mismatch`);
  check(discovery?.site===networkName,`${site}: discovery site does not match the network`);
  check(discovery?.exports?.some(x=>x.network===networkName&&x.front_man===entry.front_man),`${site}: discovery export does not match manifest`);
  check(Array.isArray(discovery?.imports),`${site}: discovery imports must be an array`);
  check(links?.version===1&&links.networks&&typeof links.networks==="object",`${site}: invalid links.json shape`);
  const headers=await read(`${base}/_headers`);
  for(const header of ["X-Content-Type-Options","X-Frame-Options","Referrer-Policy","Strict-Transport-Security","Content-Security-Policy","Permissions-Policy","Access-Control-Allow-Origin"]){
    check(headers.includes(header),`${site}: missing ${header}`);
  }
  check(headers.includes("frame-ancestors"),`${site}: CSP must declare frame-ancestors`);
  for(let i=1;i<=4;i++)check(await exists(`${base}/images/${site}-${i}.svg`),`${site}: missing local image ${site}-${i}.svg`);
  check(await exists(`${base}/404.html`),`${site}: missing static 404 page`);
}
const market=parseJson(await read("sites/market/public/agent-manifest.json"),"market manifest");
const marketNetwork=parseJson(await read("sites/market/public/haysel_market.network.json"),"market network");
const marketLinks=parseJson(await read("sites/market/public/links.json"),"market links");
const marketHeaders=await read("sites/market/public/_headers");
const expected=[
  {origin:"https://haysel-farm.pages.dev",label:"Haysel Farm",network:"haysel_farm"},
  {origin:"https://haysel-haul.pages.dev",label:"Haysel Haul",network:"haysel_haul"}
];
for(const peer of expected){
  check(market.allowed_peers.includes(peer.origin),`market: peer origin ${peer.origin} is not allowlisted`);
  check(marketNetwork.link_labels?.[peer.origin+`/${peer.network}`]===peer.label,`market: exact peer network consent label is missing for ${peer.origin}`);
  check(marketNetwork.tools?.some(agent=>(agent.tools||[]).includes(peer.origin+`/${peer.network}`)),`market: front agent does not call ${peer.origin}/${peer.network}`);
  check(Object.values(marketLinks.networks?.haysel_market||{}).includes(peer.origin+`/${peer.network}`),`market: links.json does not bind ${peer.network}`);
  check(marketHeaders.includes(peer.origin),`market: CSP does not allow the peer bridge origin ${peer.origin}`);
}
const rootPackage=parseJson(await read("package.json"),"package.json");
check(rootPackage?.workspaces?.length===3,"root package must declare all three site workspaces");
for(const site of siteNames)check(await exists(`sites/${site}/index.html`),`${site}: missing Vite entry HTML`);
const walk=async dir=>{
  for(const item of await readdir(resolve(root,dir),{withFileTypes:true})){
    const path=`${dir}/${item.name}`;
    if(item.isDirectory())await walk(path);
    else if(/\.(ts|tsx)$/.test(item.name))errors.push(`TypeScript file is excluded by the project contract: ${path}`);
  }
};
await walk("sites");
check(!(await exists(".github/workflows")),"CI workflows are excluded by the project contract");
if(errors.length){
  console.error(`Haysel manifest and static-publication checks failed (${errors.length} findings):`);
  for(const error of errors)console.error(`- ${error}`);
  process.exitCode=1;
}else{
  console.log("Haysel manifest, action bridge, tool registration and static-publication checks passed for Market, Farm and Haul.");
}
