import {mkdir,writeFile} from "node:fs/promises";
import {resolve,dirname} from "node:path";
import {fileURLToPath} from "node:url";
import {createDeploymentAssets} from "./deployment-assets.mjs";

const root=resolve(dirname(fileURLToPath(import.meta.url)),"..");
const site=process.argv[2];
if(!["market","farm","haul"].includes(site)){
  throw new Error("Usage: node scripts/generate-deployment-assets.mjs market|farm|haul");
}
const output=resolve(root,"sites",site,"public");
const assets=createDeploymentAssets(site,{env:process.env});
await mkdir(output,{recursive:true});
await Promise.all([
  writeFile(resolve(output,"deployment-version.json"),assets.versionJson,{encoding:"utf8"}),
  writeFile(resolve(output,"deployment-version.js"),assets.versionScript,{encoding:"utf8"}),
  writeFile(resolve(output,"deployment-refresh.js"),assets.refreshScript,{encoding:"utf8"}),
  writeFile(resolve(output,"site-diagnostics.js"),assets.diagnosticsScript,{encoding:"utf8"})
]);
console.log("Generated Haysel deployment assets for "+site+" ("+assets.deployment.version+").");
