import {access,readFile,readdir} from "node:fs/promises";
import {gzipSync} from "node:zlib";
import {resolve,dirname,join} from "node:path";
import {fileURLToPath} from "node:url";

const root=resolve(dirname(fileURLToPath(import.meta.url)),"..");
const runtimeLock=JSON.parse(await readFile(resolve(root,"scripts/runtime-lock.json"),"utf8"));
const allSites=["market","farm","haul"];
const requestedSites=process.argv.slice(2);
const invalidSites=requestedSites.filter(site=>!allSites.includes(site));
if(invalidSites.length)throw new Error(`Unknown site(s): ${invalidSites.join(", ")}. Expected market, farm or haul.`);
const sites=requestedSites.length?[...new Set(requestedSites)]:allSites;
const problems=[];
const report=[];
const MAX_GZIP_JS=180*1024;
const MAX_GZIP_CSS=48*1024;

function check(condition,message){if(!condition)problems.push(message);}
async function exists(path){try{await access(path);return true;}catch{return false;}}
async function readJson(path,label){
  try{return JSON.parse(await readFile(path,"utf8"));}
  catch(error){problems.push(`${label}: invalid or unreadable JSON (${error.message})`);return null;}
}
async function listFiles(dir){
  const output=[];
  for(const entry of await readdir(dir,{withFileTypes:true})){
    const absolute=join(dir,entry.name);
    if(entry.isDirectory())output.push(...await listFiles(absolute));
    else output.push(absolute);
  }
  return output;
}

for(const site of sites){
  const dist=resolve(root,"sites",site,"dist");
  const publicDir=resolve(dist);
  if(!(await exists(dist))){
    problems.push(`${site}: production dist directory is missing`);
    continue;
  }
  const required=[
    "index.html","404.html","_headers","_redirects","favicon.svg","logo.svg",
    "agent-manifest.json","links.json","site-actions.js",
    ".well-known/nsdeploy.json",".well-known/nsdeploy-agent.json",
    "bridge/action-bridge.html","bridge/agent-manifest.json",
    "runtime/index.js","deployment-version.js","deployment-version.json","deployment-refresh.js","site-diagnostics.js"
  ];
  for(const path of required)check(await exists(join(publicDir,path),),`${site}: dist is missing ${path}`);

  const deployment=await readJson(join(publicDir,"deployment-version.json"),`${site} dist deployment version`);
  check(deployment?.site===site,`${site}: deployment-version.json does not identify this site`);
  check(typeof deployment?.version==="string"&&deployment.version.length>=8,`${site}: deployment version is missing or invalid`);
  const manifest=await readJson(join(publicDir,"agent-manifest.json"),`${site} dist agent-manifest`);
  const discovery=await readJson(join(publicDir,".well-known/nsdeploy.json"),`${site} dist nsdeploy discovery`);
  const agentDiscovery=await readJson(join(publicDir,".well-known/nsdeploy-agent.json"),`${site} dist agent discovery`);
  const links=await readJson(join(publicDir,"links.json"),`${site} dist links`);
  if(manifest?.networks?.length!==1)problems.push(`${site}: dist manifest does not publish exactly one network`);
  const networkName=manifest?.networks?.[0]?.name;
  const networkPath=manifest?.networks?.[0]?.hocon?.replace(/^\.\//,"");
  if(networkName&&networkPath){
    const network=await readJson(join(publicDir,networkPath),`${site} dist network definition`);
    check(discovery?.site===networkName,`${site}: deployed discovery network does not match manifest`);
    check(agentDiscovery?.network===networkName,`${site}: deployed agent discovery does not match manifest`);
    check(links?.networks&&typeof links.networks==="object",`${site}: deployed links map is missing`);
    const frontMan=network?.tools?.find(agent=>agent.name===manifest?.networks?.[0]?.front_man);
    const frontManTools=frontMan?.tools||[];
    check(Array.isArray(frontManTools),`${site}: deployed front-man tools must be an array`);
    check(!frontManTools.some(ref=>typeof ref==="string"&&ref.startsWith("website_")), `${site}: deployed browser actions must not be declared as network tools`);
    for(const action of manifest?.actions?.agentTools||[]){
      check(!frontManTools.includes(`website_${action}`),`${site}: deployed network incorrectly references website_${action}`);
    }
  }else{
    problems.push(`${site}: manifest network entry is invalid in dist`);
  }

  if(site==="market"){
    check(await exists(join(publicDir,"demo/market-fixtures.json")),"market: dist is missing its local guided-demo fixture");
    const bridge=await readJson(join(publicDir,"bridge/agent-manifest.json"),"market dist bridge manifest");
    check(!bridge?.actions,"market: dist bridge must not share buyer write actions");
  }else{
    const cataloguePath=site==="farm"?"peer-data/lots.json":"peer-data/trucks.json";
    await readJson(join(publicDir,cataloguePath),`${site} dist peer catalogue`);
    check(!(await readFile(join(publicDir,"_headers"),"utf8")).includes("X-Frame-Options: DENY"),`${site}: X-Frame-Options DENY would block the remote bridge`);
    const bridge=await readJson(join(publicDir,"bridge/agent-manifest.json"),`${site} dist bridge manifest`);
    check(bridge?.actions?.module==="./bridge-actions.js",`${site}: dist bridge manifest does not point to bridge-actions.js`);
    check(await exists(join(publicDir,"bridge/bridge-actions.js")), `${site}: dist bridge action module is missing`);
  }

  const indexHtml=await readFile(join(publicDir,"index.html"),"utf8");
  check(indexHtml.includes('/favicon.svg'),`${site}: built index.html does not reference its browser-tab favicon`);
  check(await exists(join(publicDir,"favicon.svg")), `${site}: built favicon.svg is missing`);
  check(await exists(join(publicDir,"logo.svg")), `${site}: built logo.svg is missing`);

  for(const [path] of runtimeLock.files){
    check(await exists(join(publicDir,"runtime",path)),`${site}: dist is missing vendored runtime file runtime/${path}`);
  }

  const assetDir=join(publicDir,"assets");
  if(!(await exists(assetDir))){
    problems.push(`${site}: Vite asset directory is missing`);
    continue;
  }
  const assets=await listFiles(assetDir);
  const js=assets.filter(path=>path.endsWith(".js"));
  const css=assets.filter(path=>path.endsWith(".css"));
  check(js.length>0,`${site}: no compiled JavaScript assets found`);
  check(css.length>0,`${site}: no compiled CSS assets found`);
  const measure=async paths=>{
    let total=0;
    for(const path of paths){
      const bytes=await readFile(path);
      total+=gzipSync(bytes,{level:9}).byteLength;
    }
    return total;
  };
  const jsGzip=await measure(js);
  const cssGzip=await measure(css);
  check(jsGzip<=MAX_GZIP_JS,`${site}: compiled JavaScript gzip budget exceeded (${jsGzip} > ${MAX_GZIP_JS} bytes)`);
  check(cssGzip<=MAX_GZIP_CSS,`${site}: compiled CSS gzip budget exceeded (${cssGzip} > ${MAX_GZIP_CSS} bytes)`);
  const html=await readFile(join(publicDir,"index.html"),"utf8");
  check(html.includes("/assets/"),`${site}: index.html does not reference Vite production assets`);
  check(!html.includes("/src/main.jsx"),`${site}: published index.html still points at the uncompiled JSX entry point`);
  check(html.includes("/site-diagnostics.js")&&html.includes("/deployment-refresh.js"),`${site}: published index.html is missing runtime diagnostics or auto-refresh`);
  check(html.includes('class="app-boot-fallback"'),`${site}: published index.html has no visible startup fallback`);
  const headersText=await readFile(join(publicDir,"_headers"),"utf8");
  for(const path of ["/index.html","/deployment-version.js","/deployment-version.json","/deployment-refresh.js","/site-diagnostics.js"]){
    check(headersText.includes(path)&&headersText.includes("Cache-Control: no-store"),`${site}: ${path} is not configured to bypass caches`);
  }
  check(headersText.includes("/assets/*")&&headersText.includes("Cache-Control: public, max-age=31536000, immutable"),`${site}: hashed Vite assets should be immutable-cached`);
  const versionBootstrap=await readFile(join(publicDir,"deployment-version.js"),"utf8");
  check(versionBootstrap.includes("window.__HAYSEL_APP_BUILD_VERSION__"),`${site}: version bootstrap does not publish the local build version`);
  const refreshSource=await readFile(join(publicDir,"deployment-refresh.js"),"utf8");
  check(refreshSource.includes('cache: "no-store"')&&refreshSource.includes("location.replace"),`${site}: deployment watcher must fetch uncached version data and force a full reload`);
  const diagnosticsSource=await readFile(join(publicDir,"site-diagnostics.js"),"utf8");
  check(diagnosticsSource.includes("unhandledrejection")&&diagnosticsSource.includes("haysel-startup-error"),`${site}: startup diagnostics must surface unhandled failures`);
  report.push({site,jsAssets:js.length,cssAssets:css.length,jsGzipBytes:jsGzip,cssGzipBytes:cssGzip,runtimeFiles:runtimeLock.files.length});
}

if(problems.length){
  console.error(`Haysel build-output checks found ${problems.length} issue(s):`);
  for(const problem of problems)console.error(`- ${problem}`);
  process.exitCode=1;
}else{
  console.log(`Haysel build-output integrity checks passed for: ${sites.join(", ")}.`);
  for(const item of report){
    console.log(`${item.site}: ${item.jsAssets} JS asset(s), ${item.cssAssets} CSS asset(s), JS gzip ${item.jsGzipBytes} B, CSS gzip ${item.cssGzipBytes} B, ${item.runtimeFiles} verified runtime files`);
  }
  console.log(`Gzip budgets: JS <= ${MAX_GZIP_JS} bytes, CSS <= ${MAX_GZIP_CSS} bytes per site.`);
}
