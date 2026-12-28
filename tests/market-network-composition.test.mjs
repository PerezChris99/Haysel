import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";

const read=path=>readFile(new URL(path,import.meta.url),"utf8");

test("Market publishes a two-agent network with a real internal delegation edge",async()=>{
 const manifest=JSON.parse(await read("../sites/market/public/agent-manifest.json"));
 const network=JSON.parse(await read("../sites/market/public/haysel_market.network.json"));
 assert.equal(manifest.spec_version,"0.2");
 assert.equal(manifest.networks.length,1);
 assert.equal(manifest.networks[0].front_man,"haysel_buyer");
 assert.equal(network.cruse,undefined,"CRUSE must not be enabled network-wide");
 const agents=network.tools;
 assert.equal(agents.length,2);
 assert.equal(new Set(agents.map(agent=>agent.name)).size,2);
 const buyer=agents.find(agent=>agent.name==="haysel_buyer");
 const matcher=agents.find(agent=>agent.name==="haysel_deal_matcher");
 assert.ok(buyer);
 assert.ok(matcher);
 assert.match(buyer.instructions,/GENERATIVE UI \(CRUSE\)/);
 assert.doesNotMatch(matcher.instructions,/GENERATIVE UI \(CRUSE\)/);
 assert.ok(buyer.tools.includes("haysel_deal_matcher"));
 assert.ok(buyer.tools.includes("https://hayselfarm.pages.dev/haysel_farm"));
 assert.ok(buyer.tools.includes("https://hayselhaul.pages.dev/haysel_haul"));
 assert.deepEqual(matcher.tools,[]);
 assert.match(matcher.instructions,/Rank feasible pairs by ascending total cost/);
 assert.match(matcher.instructions,/not a booking/);
 assert.match(buyer.instructions,/Independently verify every candidate/);
});

test("Market internal specialist has no write capabilities",async()=>{
 const network=JSON.parse(await read("../sites/market/public/haysel_market.network.json"));
 const matcher=network.tools.find(agent=>agent.name==="haysel_deal_matcher");
 assert.ok(matcher);
 assert.deepEqual(matcher.tools,[]);
 assert.match(matcher.function.parameters.properties.request.description,/complete.*Farm lot and Haul quote facts/i);
 assert.doesNotMatch(matcher.instructions,/reserve_lot|reserve_truck|confirm_deal/);
 assert.match(matcher.instructions,/emit CRUSE UI blocks, forms, action proposals or site-action references/);
 assert.match(matcher.instructions,/Return plain analytical text only/);
});
