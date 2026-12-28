import test from "node:test";
import assert from "node:assert/strict";
import {disposeAgentRuntime} from "../shared/utils/agentRuntime.js";

test("runtime teardown follows the pinned sandbox API and releases cached secrets", () => {
  const originalWindow = globalThis.window;
  let disposed = 0;
  let reset = 0;
  let rejected = 0;
  const peerLlm = {apiKey:"peer-test-secret"};
  const localLlm = {apiKey:"local-test-secret"};
  const pending = new Map([["request-1",{reject(){rejected += 1;}}]]);
  const engine = {
    byokKey:"test-secret",
    routerOverride:"https://provider.example/v1",
    modelOverride:"test-model",
    byokRouter:"https://provider.example/byok",
    top:{llm:localLlm},
    sandbox:{
      pending,
      bundles:new Map([["bundle.js","source"]]),
      dispose(){disposed += 1;}
    },
    registry:{cache:new Map([["farm",{llm:peerLlm}]])},
    actions:{
      entries:new Map([["action",{}]]),
      discoveryIssues:["issue"],
      hostForms:{dispose(){this.disposed=true;}},
      onChange(){},
    },
    consent:new Map([["https://peer.example","always"]]),
    runtimeAllowedPeers:new Set(["https://peer.example"]),
    resetHistory(){reset += 1;},
    onConsent(){},
    onLinkRequired(){},
    onActionConfirm(){},
    agentRunner(){},
  };
  globalThis.window = {__nsweb:{engine,trace:{}}};

  try {
    disposeAgentRuntime({engine});
    assert.equal(disposed,1);
    assert.equal(rejected,1);
    assert.equal(pending.size,0);
    assert.equal(engine.sandbox.bundles.size,0);
    assert.equal(reset,1);
    assert.equal(localLlm.apiKey,"");
    assert.equal(peerLlm.apiKey,"");
    assert.equal(engine.byokKey,"");
    assert.equal(engine.routerOverride,"");
    assert.equal(engine.modelOverride,"");
    assert.equal(engine.byokRouter,"");
    assert.equal(engine.registry.cache.size,0);
    assert.equal(engine.actions.entries.size,0);
    assert.equal(engine.actions.discoveryIssues.length,0);
    assert.equal(engine.actions.hostForms.disposed,true);
    assert.equal(engine.actions.onChange,null);
    assert.equal(engine.consent.size,0);
    assert.equal(engine.runtimeAllowedPeers.size,0);
    assert.equal(engine.onConsent,null);
    assert.equal(engine.onLinkRequired,null);
    assert.equal(globalThis.window.__nsweb,undefined);
  } finally {
    if (originalWindow === undefined) delete globalThis.window;
    else globalThis.window = originalWindow;
  }
});

test("runtime teardown never removes a newer runtime's global handle", () => {
  const originalWindow = globalThis.window;
  const oldEngine = {sandbox:{dispose(){}},resetHistory(){}};
  const handle = {engine:{}};
  globalThis.window = {__nsweb:handle};
  try {
    disposeAgentRuntime({engine:oldEngine});
    assert.equal(globalThis.window.__nsweb,handle);
  } finally {
    if (originalWindow === undefined) delete globalThis.window;
    else globalThis.window = originalWindow;
  }
});

test("runtime teardown tolerates a partially initialized engine", () => {
  assert.doesNotThrow(() => disposeAgentRuntime({engine:{}}));
  assert.doesNotThrow(() => disposeAgentRuntime(null));
});
