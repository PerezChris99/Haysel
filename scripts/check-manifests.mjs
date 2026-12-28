import {readFile,access,readdir} from "node:fs/promises";
import {resolve,dirname} from "node:path";
import {fileURLToPath} from "node:url";

const root=resolve(dirname(fileURLToPath(import.meta.url)),"..");
const sites=["market","farm","haul"];
const errors=[];
async function read(path){return readFile(resolve(root,path),"utf8");}
async function exists(path){try{await access(resolve(root,path));return true;}catch{return false;}}
function check(ok,message){if(!ok)errors.push(message);}
function json(raw,path){try{return JSON.parse(raw);}catch(error){errors.push(`${path}: invalid JSON: ${error.message}`);return null;}}
for(const site of sites){
  const pub=`sites/${site}/public`;
  const manifest=json(await read(`${pub}/agent-manifest.json`),`${pub}/agent-manifest.json`);
  if(!manifest)continue;
  check(manifest.spec_version==="0.2",`${site}: expected the judging-period MVP 0.2 manifest baseline`);
  check(Array.isArray(manifest.networks)&&manifest.networks.length===1,`${site}: expected exactly one published network`);
  const entry=manifest.networks?.[0];if(!entry)continue;
  const name=entry.name;
  check(entry.hocon===`./${name}.network.json`,`${site}: manifest network file path does not match ${name}`);
  const network=json(await read(`${pub}/${name}.network.json`),`${pub}/${name}.network.json`);
  const links=json(await read(`${pub}/links.json`),`${pub}/links.json`);
  const discovery=json(await read(`${pub}/.well-known/nsdeploy.json`),`${pub}/.well-known/nsdeploy.json`);
  const agentDiscovery=json(await read(`${pub}/.well-known/nsdeploy-agent.json`),`${pub}/.well-known/nsdeploy-agent.json`);
  const bridge=json(await read(`${pub}/bridge/agent-manifest.json`),`${pub}/bridge/agent-manifest.json`);
  const actions=manifest.actions||{};
  check(actions.version===1,`${site}: action protocol version must be 1`);
  check(actions.module==="./site-actions.js",`${site}: actions.module must be ./site-actions.js`);
  check(actions.bridge==="./bridge/action-bridge.html",`${site}: actions.bridge must point to the owner-origin bridge`);
  for(const path of ["site-actions.js","bridge/action-bridge.html",".nojekyll","_headers","_redirects","404.html","favicon.svg","logo.svg"]){
    check(await exists(`${pub}/${path}`),`${site}: missing public file ${path}`);
  }
  const html=await read(`sites/${site}/index.html`);
  check(html.includes('rel="icon"')&&html.includes('/favicon.svg'),`${site}: browser-tab favicon is not linked in index.html`);
  check(html.includes("/deployment-version.js")&&html.includes("/site-diagnostics.js")&&html.includes("/deployment-refresh.js"),site + ": version bootstrap, startup diagnostics and deployment refresh scripts must be loaded by index.html");
  check(html.includes('class="app-boot-fallback"'),site + ": index.html must contain a visible startup fallback instead of an empty root");
  const sitePackage=json(await read("sites/" + site + "/package.json"),site + " package.json");
  check(sitePackage?.scripts?.prebuild?.includes("generate-deployment-assets.mjs " + site),site + ": prebuild must generate deployment assets before Vite copies public files");
  const mainEntry=await read("sites/" + site + "/src/main.jsx");
  check(mainEntry.includes("RootErrorBoundary"),site + ": React entry must catch render failures with the shared error boundary");
  const actionSource=await read(`${pub}/site-actions.js`);
  check(!actionSource.includes("multipleOf"),`${site}: action schemas use unsupported multipleOf; enforce quantity precision in the action handler instead`);
  if(site!=="market")check(actionSource.includes("registerBridgeActions"),`${site}: owner action module must expose separate bridge registration`);
  const bridgeHtml=await read(`${pub}/bridge/action-bridge.html`);
  check(bridgeHtml.includes("../runtime/action-bridge.js"),`${site}: bridge HTML must load the official runtime action-bridge.js`);
  check(bridge?.networks?.some(n=>n.name===name),`${site}: bridge manifest must identify ${name}`);
  if(site!=="market"){
    check(bridge?.actions?.version===1,`${site}: remote action bridge version must be 1`);
    check(bridge?.actions?.module==="./bridge-actions.js",`${site}: remote bridge must load ./bridge-actions.js`);
    check(await exists(`${pub}/bridge/bridge-actions.js`),`${site}: bridge-actions.js is missing`);
    const bridgeSource=await read(`${pub}/bridge/bridge-actions.js`);
    check(bridgeSource.includes("registerBridgeActions")&&bridgeSource.includes("as registerActions"),`${site}: bridge module must export the separate registerBridgeActions catalog as registerActions`);
  }else{
    check(!bridge?.actions,`market: buyer-specific write actions must not be shared with peer visitors`);
  }
  const names=actions.agentTools||[];
  check(Array.isArray(names)&&names.length>0,`${site}: manifest actions.agentTools is empty`);
  const frontManAgent=network?.tools?.find(agent=>agent.name===entry.front_man);
  const networkToolRefs=frontManAgent?.tools||[];
  check(Array.isArray(networkToolRefs),`${site}: front-man tools must be an array`);
  if(site==="market"){
    const agents=network?.tools||[];
    const agentNames=agents.map(agent=>agent?.name).filter(Boolean);
    const matcher=agents.find(agent=>agent?.name==="haysel_deal_matcher");
    check(agents.length===2&&new Set(agentNames).size===2,"market: publish exactly two distinct internal agents for the interoperability profile");
    check(!Object.hasOwn(network||{},"cruse"),"market: do not enable CRUSE network-wide; scope the action catalogue to the buyer front agent");
    check(typeof frontManAgent?.instructions==="string"&&frontManAgent.instructions.includes("GENERATIVE UI (CRUSE)"),"market: buyer front agent must opt into CRUSE action context");
    check(typeof matcher?.instructions==="string"&&!matcher.instructions.includes("GENERATIVE UI (CRUSE)"),"market: read-only specialist must not opt into CRUSE action context");
    check(networkToolRefs.includes("haysel_deal_matcher"),"market: buyer front-man must delegate to haysel_deal_matcher");
    check(Boolean(matcher&&Array.isArray(matcher.tools)&&matcher.tools.length===0),"market: haysel_deal_matcher must be a leaf specialist with no unapproved tools");
    check(typeof matcher?.instructions==="string"&&matcher.instructions.includes("Rank feasible pairs")&&matcher.instructions.includes("not a booking"),"market: deal matcher must perform grounded ranking without claiming a booking");
    check(matcher?.instructions?.includes("emit CRUSE UI blocks")&&matcher.instructions.includes("Return plain analytical text only"),"market: deal matcher must not emit action proposals or CRUSE UI");
  }
  for(const actionName of names){
    check(actionSource.includes(`name:"${actionName}"`),`${site}: site-actions.js does not register ${actionName}`);
    check(!networkToolRefs.includes(`website_${actionName}`),`${site}: browser action website_${actionName} must not be declared as a network tool`);
  }
  check(!networkToolRefs.some(ref=>typeof ref==="string"&&ref.startsWith("website_")),`${site}: browser-owned actions must stay in the CRUSE action catalogue, not network.tools`);
  check(manifest.peer_policy?.mode==="closed",`${site}: peer policy must be closed`);
  check(manifest.llm_router?.base_url==="https://api.openai.com/v1",`${site}: default inference router must be browser-callable OpenAI-compatible API`);
  check(manifest.llm_router?.byok_router==="https://api.openai.com/v1",`${site}: BYOK router default must match the browser-callable OpenAI endpoint`);
  check(network?.llm_config?.model_name==="gpt-4.1-mini",`${site}: network model must match the published default router profile`);
  check(Array.isArray(manifest.allowed_peers),`${site}: allowed_peers must be an array`);
  check(discovery?.protocol==="nsdeploy-link/v1",`${site}: discovery protocol is not nsdeploy-link/v1`);
  check(manifest.agent_mcp?.protocol==="nsdeploy-agent-mcp/v1",`${site}: agent_mcp protocol is missing or invalid`);
  check(manifest.agent_mcp?.available===false,`${site}: static MCP facade must be declared unavailable`);
  check(agentDiscovery?.network===name&&agentDiscovery?.front_man===entry.front_man,`${site}: .well-known/nsdeploy-agent.json does not mirror agent identity`);
  check(discovery?.site===name,`${site}: discovery site does not match network name`);
  check(discovery?.exports?.some(x=>x.network===name&&x.front_man===entry.front_man),`${site}: discovery export does not match manifest`);
  check(Array.isArray(discovery?.imports),`${site}: discovery imports must be an array`);
  check(links?.version===1&&links.networks&&typeof links.networks==="object",`${site}: links.json shape is invalid`);
  const redirects=await read(`${pub}/_redirects`);
  check(redirects.split(/\r?\n/).some(line=>line.trim()==="/* /index.html 200"),`${site}: static SPA fallback to index.html is missing`);
  const headers=await read(`${pub}/_headers`);
  for(const path of ["/index.html","/deployment-version.js","/deployment-version.json","/deployment-refresh.js","/site-diagnostics.js"]){
    check(headers.includes(path)&&headers.includes("Cache-Control: no-store"),site + ": " + path + " must bypass browser/CDN caches after deployments");
  }
  check(headers.includes("/assets/*")&&headers.includes("Cache-Control: public, max-age=31536000, immutable"),site + ": content-hashed Vite assets should be immutable-cached");
  for(const header of ["X-Content-Type-Options","Referrer-Policy","Strict-Transport-Security","Content-Security-Policy","Permissions-Policy","Access-Control-Allow-Origin"]){
    check(headers.includes(header),`${site}: missing required header ${header}`);
  }
  check(headers.includes("frame-ancestors"),`${site}: CSP must declare frame-ancestors`);
  check(headers.includes("https://api.openai.com"),`${site}: CSP must allow the configured browser inference router`);
  check(!headers.includes("https://api.otari.ai"),`${site}: hosted Otari must not be configured as a browser router`);
  if(site==="market")check(headers.includes("X-Frame-Options: DENY"),"market: X-Frame-Options must remain DENY because no peer action bridge is shared");
  else check(!headers.includes("X-Frame-Options: DENY"),`${site}: X-Frame-Options DENY blocks the Market action bridge; rely on the exact CSP frame-ancestors allowlist`);
  const callerOrigins=["https://haysel.pages.dev","https://perez.haysel.pages.dev"];
  if(site!=="market"){
    for(const callerOrigin of callerOrigins){
      check(headers.includes(callerOrigin)&&headers.includes("frame-ancestors"),`${site}: CSP does not permit Market action-bridge caller ${callerOrigin}`);
    }
    check(actionSource.includes("https://haysel.pages.dev")&&actionSource.includes("https://perez.haysel.pages.dev")&&!actionSource.includes("87e87158.haysel.pages.dev"),site + ": action bridge must trust canonical Market and stable branch preview only");
  }
  const siteSource=await read(`sites/${site}/src/site.js`);
  const homeSource=await read(`sites/${site}/src/pages/Home.jsx`);
  if(site!=="market"){
    check(homeSource.includes("https://haysel.pages.dev/#guided-demo"),site + ": buyer workflow CTA must point to the canonical Market hostname");
    check(!homeSource.includes("87e87158.haysel.pages.dev"),site + ": retired Market hostname must not remain in public navigation");
    check(actionSource.includes('const MARKET_ORIGINS=["https://haysel.pages.dev","https://perez.haysel.pages.dev"];'),site + ": action bridge must trust production Market and stable branch preview");
    check(!actionSource.includes("87e87158.haysel.pages.dev"),site + ": retired Market hostname must not be trusted by owner-origin actions");
  }
  const anchorTargets=[...siteSource.matchAll(/href:"\/?#([a-z0-9-]+)"/g)].map(match=>match[1]);
  const primaryTarget=siteSource.match(/primaryHref:"\/?#([a-z0-9-]+)"/);
  if(primaryTarget)anchorTargets.push(primaryTarget[1]);
  check(anchorTargets.length>0,`${site}: no in-page navigation targets are configured`);
  for(const target of new Set(anchorTargets)){
    check(homeSource.includes(`id="${target}"`),`${site}: configured navigation target #${target} is missing from Home.jsx`);
  }
  check(siteSource.includes("heroImage:"),`${site}: hero must use a photographic image URL`);
  check(siteSource.includes("heroCreditUrl:"),`${site}: hero photo attribution link is missing`);
  check(headers.includes("https://upload.wikimedia.org"),`${site}: CSP does not allow the credited Wikimedia photo host`);
}

const deploymentAssets=await read("scripts/deployment-assets.mjs");
const deploymentGenerator=await read("scripts/generate-deployment-assets.mjs");
check(["deployment-version.json","deployment-version.js","deployment-refresh.js","site-diagnostics.js"].every(name=>deploymentGenerator.includes(`"${name}"`)),"Deployment prebuild must write all four deployment metadata, refresh and diagnostics assets");
check(deploymentAssets.includes("window.__HAYSEL_APP_BUILD_VERSION__")&&deploymentAssets.includes('cache: "no-store"')&&deploymentAssets.includes("unhandledrejection")&&deploymentAssets.includes("haysel-startup-error"),"Deployment asset factory must generate the version marker, uncached refresh watcher and startup diagnostics");
check(deploymentGenerator.includes("createDeploymentAssets")&&deploymentGenerator.includes("writeFile"),"Deployment prebuild must write generated assets into the public directory");
const rootBoundary=await read("shared/components/RootErrorBoundary.jsx");
check(rootBoundary.includes("getDerivedStateFromError")&&rootBoundary.includes("hayselAppReady"),"shared React root must provide a render error boundary and mark successful startup");
const readme=await read("README.md");
const deploymentDoc=await read("docs/operations/deployment.md");
for(const [url,label] of [["https://haysel.pages.dev/","Market"],["https://hayselfarm.pages.dev/","Farm"],["https://hayselhaul.pages.dev/","Haul"]]){
  check(readme.includes(url),"README must list the canonical " + label + " URL");
  check(deploymentDoc.includes(url),"deployment guide must list the canonical " + label + " URL");
}
check(!readme.includes("87e87158.haysel.pages.dev"),"README must not publish the retired deployment-specific Market URL");
const layoutSource=await read("shared/components/Layout.jsx");
check(layoutSource.includes('<a key={item.href} href={item.href}>'),"shared Layout must use native anchors so same-page navigation scrolls to its target");
const market=json(await read("sites/market/public/agent-manifest.json"),"market manifest");
const buyer=json(await read("sites/market/public/haysel_market.network.json"),"market network");
const links=json(await read("sites/market/public/links.json"),"market links");
const marketHeaders=await read("sites/market/public/_headers");
const peers=[
  {origin:"https://hayselfarm.pages.dev",network:"haysel_farm",label:"Haysel Farm"},
  {origin:"https://hayselhaul.pages.dev",network:"haysel_haul",label:"Haysel Haul"}
];
for(const peer of peers){
  const url=`${peer.origin}/${peer.network}`;
  check(market.allowed_peers.includes(peer.origin),`market: peer origin ${peer.origin} is not allowlisted`);
  check(buyer.link_labels?.[url]===peer.label,`market: peer consent label missing for ${url}`);
  check(buyer.tools?.some(agent=>(agent.tools||[]).includes(url)),`market: buyer agent does not call ${url}`);
  check(Object.values(links.networks?.haysel_market||{}).includes(url),`market: links.json does not bind ${url}`);
  check(marketHeaders.includes(peer.origin),`market: CSP does not allow peer bridge origin ${peer.origin}`);
  check(marketHeaders.includes("frame-src")&&marketHeaders.includes(peer.origin),`market: CSP frame-src does not allow peer bridge origin ${peer.origin}`);
}
const rootPackage=json(await read("package.json"),"package.json");
const lockfile=json(await read("package-lock.json"),"package-lock.json");
check(rootPackage?.workspaces?.length===3,"root package must declare three site workspaces");
check(lockfile?.lockfileVersion===3,"package-lock.json must use npm lockfile version 3");
check(JSON.stringify(lockfile?.packages?.[""]?.workspaces||[])===JSON.stringify(rootPackage?.workspaces||[]),"package-lock.json workspaces must match package.json");
for(const site of sites)check(await exists(`sites/${site}/index.html`),`${site}: Vite entry index.html missing`);
const walk=async dir=>{for(const item of await readdir(resolve(root,dir),{withFileTypes:true})){const path=`${dir}/${item.name}`;if(item.isDirectory())await walk(path);else if(/\.(ts|tsx)$/.test(item.name))errors.push(`TypeScript is excluded by the project contract: ${path}`);}};
await walk("sites");
const workflowPath=".github/workflows/verify.yml";
check(!(await exists(workflowPath)),"GitHub Actions workflow must remain removed under the documented quota policy");
if(errors.length){console.error(`Haysel static checks found ${errors.length} issue(s):`);for(const error of errors)console.error(`- ${error}`);process.exitCode=1;}
else console.log("Haysel manifest, action bridge, peer and static-publication checks passed.");
