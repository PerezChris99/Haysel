import {readFile,access,readdir} from "node:fs/promises";
import {resolve,dirname,relative} from "node:path";
import {fileURLToPath} from "node:url";
import assert from "node:assert/strict";

const root=resolve(dirname(fileURLToPath(import.meta.url)),"..");
const siteNames=["market","farm","haul"];
const errors=[];
async function read(path){return readFile(resolve(root,path),"utf8");}
async function exists(path){try{await access(resolve(root,path));return true;}catch{return false;}}
function check(condition,message){if(!condition)errors.push(message);}
function parseJson(text,path){try{return JSON.parse(text);}catch(error){errors.push(`${path}: invalid JSON: ${error.message}`);return null;}}
for(const site of siteNames){
 const base=`sites/${site}/public`;
 const manifestPath=`${base}/agent-manifest.json`;
 const manifest=parseJson(await read(manifestPath),manifestPath);
 if(!manifest)continue;
 check(Array.isArray(manifest.networks)&&manifest.networks.length===1,`${site}: must publish one declared network`);
 const networkEntry=manifest.networks?.[0];
 if(!networkEntry)continue;
 const networkName=networkEntry.name;
 const networkPath=`${base}/${networkName}.network.json`;
 check(networkEntry.hocon===`./${networkName}.network.json`,`${site}: manifest HOCON path must resolve to ${networkPath}`);
 const network=parseJson(await read(networkPath),networkPath);
 const links=parseJson(await read(`${base}/links.json`),`${base}/links.json`);
 const discovery=parseJson(await read(`${base}/.well-known/nsdeploy.json`),`${base}/.well-known/nsdeploy.json`);
 const actions=manifest.actions||{};
 check(actions.version===1,`${site}: action protocol version must be 1`);
 check(actions.module==="./site-actions.js",`${site}: actions.module must point to site-actions.js`);
 check(actions.bridge==="./bridge/action-bridge.html",`${site}: actions.bridge must point to the owning-origin bridge`);
 for(const file of ["site-actions.js","bridge/action-bridge.html",".nojekyll","_headers"]){
  check(await exists(`${base}/${file}`),`${site}: missing ${file}`);
 }
 const actionSource=await read(`${base}/site-actions.js`);
 const actionNames=actions.agentTools||[];
 check(Array.isArray(actionNames)&&actionNames.length>0,`${site}: manifest has no agentTools`);
 for(const name of actionNames){
  check(new RegExp(`name\\s*:\\s*["']${name}["']`).test(actionSource),`${site}: site-actions.js does not register ${name}`);
  check(network?.tools?.some(agent=>agent.tools?.includes(`website_${name}`)),`${site}: no network agent declares website_${name}`);
 }
 check(manifest.peer_policy?.mode==="closed",`${site}: peer policy must be closed`);
 check(Array.isArray(manifest.allowed_peers),`${site}: allowed_peers must be an array`);
 check(discovery?.protocol==="nsdeploy-link/v1",`${site}: discovery protocol mismatch`);
 check(discovery?.site===networkName,`${site}: discovery site does not match its network`);
 check(Array.isArray(discovery?.exports)&&discovery.exports.some(x=>x.network===networkName&&x.front_man===networkEntry.front_man),`${site}: discovery export does not match manifest`);
 check(Array.isArray(discovery?.imports),`${site}: discovery imports must be an array`);
 check(links?.version===1&&links.networks&&typeof links.networks==="object",`${site}: invalid links.json shape`);
 const headers=await read(`${base}/_headers`);
 for(const required of ["X-Content-Type-Options","X-Frame-Options","Referrer-Policy","Strict-Transport-Security","Content-Security-Policy","Permissions-Policy","Access-Control-Allow-Origin"]){
  check(headers.includes(required),`${site}: missing ${required} header`);
 }
 for(let i=1;i<=4;i++)check(await exists(`${base}/images/${site}-${i}.svg`),`${site}: missing local image ${site}-${i}.svg`);
}
const market=parseJson(await read("sites/market/public/agent-manifest.json"),"market manifest");
const marketNetwork=parseJson(await read("sites/market/public/haysel_market.network.json"),"market network");
const marketLinks=parseJson(await read("sites/market/public/links.json"),"market links");
const expectedPeers=["https://haysel-farm.pages.dev","https://haysel-haul.pages.dev"];
for(const peer of expectedPeers){
 check(market?.allowed_peers?.includes(peer),`market: peer origin ${peer} is not allowlisted`);
 check(Object.values(marketNetwork?.link_labels||{}).includes(peer.endsWith("farm.pages.dev")?"Haysel Farm":"Haysel Haul"),`market: peer consent label is missing for ${peer}`);
 check(JSON.stringify(marketNetwork?.tools||[]).includes(peer),`market: network does not declare peer ${peer}`);
 check(JSON.stringify(marketLinks?.networks||{}).includes(peer),`market: links.json does not bind ${peer}`);
}
const rootPkg=parseJson(await read("package.json"),"package.json");
check(rootPkg?.workspaces?.length===3,"root package must declare all three workspaces");
for(const site of siteNames)check(await exists(`sites/${site}/index.html`),`${site}: missing Vite entry HTML`);
const walk=async dir=>{for(const item of await readdir(resolve(root,dir),{withFileTypes:true})){const path=`${dir}/${item.name}`;if(item.isDirectory())await walk(path);else if(/\.(ts|tsx)$/.test(item.name))errors.push(`TypeScript file is excluded by the project contract: ${path}`);}};
await walk("sites");
check(!(await exists(".github/workflows")),"CI workflows are excluded by the project contract");
if(errors.length){console.error(`Haysel manifest checks failed (${errors.length} findings):`);for(const error of errors)console.error(`- ${error}`);process.exitCode=1;}else{console.log("Haysel manifest and static-publication checks passed for Market, Farm and Haul.");}
