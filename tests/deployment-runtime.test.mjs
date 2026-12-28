import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {createDeploymentAssets} from "../scripts/deployment-assets.mjs";

const read=path=>readFile(new URL(path,import.meta.url),"utf8");
const sites=["market","farm","haul"];
const canonicalUrls=[
  "https://haysel.pages.dev/",
  "https://hayselfarm.pages.dev/",
  "https://hayselhaul.pages.dev/"
];

test("each site generates deployment assets in prebuild and exposes startup guards",async()=>{
  for(const site of sites){
    const html=await read(`../sites/${site}/index.html`);
    assert.match(html,/class="app-boot-fallback"/,`${site}: missing visible loading fallback`);
    assert.match(html,/src="\/deployment-version\.js"/,`${site}: missing deployment version bootstrap`);
    assert.match(html,/src="\/site-diagnostics\.js"/,`${site}: missing startup diagnostics`);
    assert.match(html,/src="\/deployment-refresh\.js"/,`${site}: missing deployment watcher`);
    assert.match(html,/src="\/src\/main\.jsx"/,`${site}: Vite source entry should be rewritten in production build`);

    const config=await read(`../sites/${site}/vite.config.js`);
    assert.ok(!config.includes("createDeploymentVersionPlugin"),`${site}: build must not rely on the custom Vite deployment plugin`);
    const pkg=JSON.parse(await read(`../sites/${site}/package.json`));
    assert.ok(pkg.scripts.prebuild.includes(`generate-deployment-assets.mjs ${site}`),`${site}: prebuild must generate static public assets`);
    const entry=await read(`../sites/${site}/src/main.jsx`);
    assert.match(entry,/RootErrorBoundary/,`${site}: React root is missing an error boundary`);
    assert.ok(!entry.includes("__HAYSEL_BUILD_VERSION__"),`${site}: app must not depend on a custom Vite define`);
  }
});

test("each site avoids stale page and version metadata while hashed assets remain immutable",async()=>{
  for(const site of sites){
    const headers=await read(`../sites/${site}/public/_headers`);
    assert.ok(headers.startsWith("/*" + String.fromCharCode(10) + "  Cache-Control: no-store, max-age=0, must-revalidate"),`${site}: root and navigations must not be cached`);
    for(const pathname of ["/index.html","/deployment-version.js","/deployment-version.json","/deployment-refresh.js","/site-diagnostics.js"]){
      assert.ok(headers.includes(pathname),`${site}: missing cache rule for ${pathname}`);
      const rule=headers.slice(headers.indexOf(pathname),headers.indexOf(pathname)+160);
      assert.match(rule,/Cache-Control: no-store, max-age=0, must-revalidate/,`${site}: ${pathname} must not be cached`);
    }
    assert.match(headers,/\/assets\/\*[\s\S]*Cache-Control: public, max-age=31536000, immutable/);
  }
});

test("all published navigation and peer trust use the canonical production Market URL",async()=>{
  const readme=await read("../README.md");
  const deployment=await read("../docs/operations/deployment.md");
  for(const url of canonicalUrls){
    assert.ok(readme.includes(url),`README is missing ${url}`);
    assert.ok(deployment.includes(url),`deployment guide is missing ${url}`);
  }
  assert.ok(!readme.includes("87e87158.haysel.pages.dev"),"README still contains the retired Market alias");
  for(const site of ["farm","haul"]){
    const home=await read(`../sites/${site}/src/pages/Home.jsx`);
    assert.ok(home.includes("https://haysel.pages.dev/#guided-demo"),`${site} CTA does not open the canonical Market workflow`);
    const actions=await read(`../sites/${site}/public/site-actions.js`);
    assert.ok(actions.includes('const MARKET_ORIGINS=["https://haysel.pages.dev","https://perez.haysel.pages.dev"];'),`${site} bridge must trust production Market and its stable branch preview`);
    assert.ok(!actions.includes("87e87158.haysel.pages.dev"),`${site} bridge still trusts the retired hostname`);
    const headers=await read(`../sites/${site}/public/_headers`);
    assert.ok(headers.includes("frame-ancestors https://haysel.pages.dev"),`${site} CSP does not allow the canonical Market action bridge`);
    assert.ok(headers.includes("https://perez.haysel.pages.dev"),`${site} CSP must permit the stable Market branch preview`);
    assert.ok(!headers.includes("87e87158.haysel.pages.dev"),`${site} CSP still trusts the retired deployment-specific hostname`);
  }
});

test("deployment generator returns a unique version and the required public scripts",()=>{
  const assets=createDeploymentAssets("farm",{
    env:{CF_PAGES_COMMIT_SHA:"abcdef1234567890"},
    now:()=>1797872665000
  });
  assert.equal(assets.deployment.site,"farm");
  assert.match(assets.deployment.version,/^abcdef123456-/);
  assert.match(assets.versionJson,/"version":"abcdef123456-/);
  assert.match(assets.versionScript,/window\.__HAYSEL_APP_BUILD_VERSION__/);
  assert.match(assets.refreshScript,/cache: "no-store"/);
  assert.match(assets.refreshScript,/setInterval\(checkForNewDeployment, 30000\)/);
  assert.match(assets.refreshScript,/window\.location\.replace/);
  assert.match(assets.diagnosticsScript,/unhandledrejection/);
  assert.match(assets.diagnosticsScript,/haysel-startup-error/);
});

test("deployment generator refuses an unknown site name",()=>{
  assert.throws(()=>createDeploymentAssets("warehouse"),/Unknown Haysel site/);
});

test("official conformance checker defaults to the three canonical production sites",async()=>{
  const script=await read("../scripts/check-conformance.sh");
  assert.ok(script.includes('MARKET_URL="${HAYSEL_MARKET_URL:-https://haysel.pages.dev/}"'));
  assert.ok(script.includes('FARM_URL="${HAYSEL_FARM_URL:-https://hayselfarm.pages.dev/}"'));
  assert.ok(script.includes('HAUL_URL="${HAYSEL_HAUL_URL:-https://hayselhaul.pages.dev/}"'));
  assert.ok(script.includes('MARKET_ORIGIN="${HAYSEL_MARKET_ORIGIN:-https://haysel.pages.dev}"'));
  assert.ok(!script.includes("haysel-market.pages.dev"));
  assert.ok(!script.includes("haysel-farm.pages.dev"));
  assert.ok(!script.includes("haysel-haul.pages.dev"));
});

test("hash navigation scrolls after client-rendered sections are mounted",async()=>{
  const shell=await read("../shared/components/SiteShell.jsx");
  assert.match(shell,/const\{pathname,hash\}=useLocation\(\)/);
  assert.match(shell,/requestAnimationFrame/);
  assert.match(shell,/scrollIntoView\(\{behavior:"auto",block:"start"\}\)/);
  assert.match(shell,/\[pathname,hash\]/);
});

test("owner publishing context and browser agent use the full width in a vertical flow",async()=>{
  const styles=await read("../shared/styles/globals.css");
  assert.match(styles,/\.owner-section\{[\s\S]*?grid-template-columns:minmax\(0,1fr\)/);
  assert.match(styles,/\.owner-section > \*\{min-width:0;width:100%\}/);
  assert.match(styles,/\.agent-widget\{width:100%;min-width:0\}/);
});

test("all navigation and network footer links use current public site origins",async()=>{
  const footer=await read("../shared/components/Footer.jsx");
  assert.ok(footer.includes('href="https://haysel.pages.dev/"'));
  assert.ok(footer.includes('href="https://hayselfarm.pages.dev/"'));
  assert.ok(footer.includes('href="https://hayselhaul.pages.dev/"'));
  assert.ok(!footer.includes("87e87158.haysel.pages.dev"));
  for(const site of ["farm","haul"]){
    const manifest=JSON.parse(await read(`../sites/${site}/public/agent-manifest.json`));
    assert.deepEqual(manifest.allowed_peers,["https://haysel.pages.dev","https://perez.haysel.pages.dev"]);
  }
});

test("CSP allows each provider exposed by the pinned BYOK settings UI",async()=>{
  const providerOrigins=[
    "https://api.openai.com",
    "https://openrouter.ai",
    "https://api.groq.com",
    "https://generativelanguage.googleapis.com",
    "https://api.anthropic.com"
  ];
  for(const site of sites){
    const headers=await read(`../sites/${site}/public/_headers`);
    for(const origin of providerOrigins){
      assert.ok(headers.includes(origin),`${site}: CSP blocks supported BYOK provider ${origin}`);
    }
  }
});
