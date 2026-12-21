import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {createDeploymentVersionPlugin} from "../scripts/vite-deployment-plugin.mjs";

const read=path=>readFile(new URL(path,import.meta.url),"utf8");
const sites=["market","farm","haul"];
const canonicalUrls=[
  "https://haysel.pages.dev/",
  "https://hayselfarm.pages.dev/",
  "https://hayselhaul.pages.dev/"
];

test("every site has a visible boot fallback, startup diagnostics and deployment watcher",async()=>{
  for(const site of sites){
    const html=await read(`../sites/${site}/index.html`);
    assert.match(html,/class="app-boot-fallback"/,`${site}: missing visible loading fallback`);
    assert.match(html,/src="\/site-diagnostics\.js"/,`${site}: missing startup diagnostics`);
    assert.match(html,/src="\/deployment-refresh\.js"/,`${site}: missing deployment watcher`);
    assert.match(html,/src="\/src\/main\.jsx"/,`${site}: Vite source entry should be rewritten in production build`);

    const config=await read(`../sites/${site}/vite.config.js`);
    assert.ok(config.includes(`createDeploymentVersionPlugin("${site}")`),`${site}: version plugin is not registered`);
    const entry=await read(`../sites/${site}/src/main.jsx`);
    assert.match(entry,/RootErrorBoundary/,`${site}: React root is missing an error boundary`);
    assert.match(entry,/__HAYSEL_BUILD_VERSION__/,`${site}: app version is not exposed to the refresh watcher`);
  }
});

test("each deployed site disables caching for HTML and version assets while preserving hashed asset caching",async()=>{
  for(const site of sites){
    const headers=await read(`../sites/${site}/public/_headers`);
    assert.ok(headers.startsWith("/*" + String.fromCharCode(10) + "  Cache-Control: no-store, max-age=0, must-revalidate"),`${site}: root and navigations must not be cached`);
    for(const pathname of ["/index.html","/deployment-version.json","/deployment-refresh.js","/site-diagnostics.js"]){
      assert.ok(headers.includes(pathname),`${site}: missing cache rule for ${pathname}`);
      const rule=headers.slice(headers.indexOf(pathname),headers.indexOf(pathname)+160);
      assert.match(rule,/Cache-Control: no-store, max-age=0, must-revalidate/,`${site}: ${pathname} must not be cached`);
    }
    assert.match(headers,/\/assets\/\*[\s\S]*Cache-Control: public, max-age=31536000, immutable/);
  }
});

test("all published navigation and peer trust use the canonical production Market URL",async()=>{
  const readme=await read("../README.md");
  const deployment=await read("../docs/deployment.md");
  for(const url of canonicalUrls){
    assert.ok(readme.includes(url),`README is missing ${url}`);
    assert.ok(deployment.includes(url),`deployment guide is missing ${url}`);
  }
  assert.ok(!readme.includes("87e87158.haysel.pages.dev"),"README still contains the retired Market alias");
  for(const site of ["farm","haul"]){
    const home=await read(`../sites/${site}/src/pages/Home.jsx`);
    assert.ok(home.includes("https://haysel.pages.dev/#guided-demo"),`${site} CTA does not open the canonical Market workflow`);
    const actions=await read(`../sites/${site}/public/site-actions.js`);
    assert.ok(actions.includes('const MARKET_ORIGINS=["https://haysel.pages.dev"];'),`${site} bridge does not trust the canonical caller exclusively`);
    assert.ok(!actions.includes("87e87158.haysel.pages.dev"),`${site} bridge still trusts the retired hostname`);
    const headers=await read(`../sites/${site}/public/_headers`);
    assert.ok(headers.includes("frame-ancestors https://haysel.pages.dev"),`${site} CSP does not allow the canonical Market action bridge`);
    assert.ok(!headers.includes("87e87158.haysel.pages.dev"),`${site} CSP still trusts the retired Market hostname`);
  }
});

test("deployment plugin emits the expected uncached deployment version and watcher assets",()=>{
  const plugin=createDeploymentVersionPlugin("farm",{
    env:{CF_PAGES_COMMIT_SHA:"abcdef1234567890"},
    now:()=>1797872665000
  });
  const config=plugin.config();
  assert.match(config.define.__HAYSEL_BUILD_VERSION__,/abcdef123456/);
  const emitted=[];
  plugin.generateBundle.call({emitFile:file=>emitted.push(file)});
  const byName=Object.fromEntries(emitted.map(file=>[file.fileName,String(file.source)]));
  assert.deepEqual(Object.keys(byName).sort(),[
    "deployment-refresh.js","deployment-version.json","site-diagnostics.js"
  ]);
  const deployment=JSON.parse(byName["deployment-version.json"]);
  assert.equal(deployment.site,"farm");
  assert.match(deployment.version,/^abcdef123456-/);
  assert.match(byName["deployment-refresh.js"],/cache: "no-store"/);
  assert.match(byName["deployment-refresh.js"],/setInterval\(checkForNewDeployment, 30000\)/);
  assert.match(byName["deployment-refresh.js"],/window\.location\.replace/);
  assert.match(byName["site-diagnostics.js"],/unhandledrejection/);
  assert.match(byName["site-diagnostics.js"],/haysel-startup-error/);
});

test("deployment plugin refuses an unknown site name",()=>{
  assert.throws(()=>createDeploymentVersionPlugin("warehouse"),/Unknown Haysel site/);
});
