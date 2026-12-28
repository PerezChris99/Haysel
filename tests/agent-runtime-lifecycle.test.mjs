import test from "node:test";
import assert from "node:assert/strict";
import {disposeAgentRuntime} from "../shared/utils/agentRuntime.js";

test("runtime teardown resets state, terminates its worker and clears its own debug handle", () => {
  const originalWindow = globalThis.window;
  let terminated = 0;
  let reset = 0;
  const engine = {
    byokKey: "test-secret",
    routerOverride: "https://provider.example/v1",
    top: {llm:{apiKey:"test-secret"}},
    sandbox: {terminate(){terminated += 1;}},
    resetHistory(){reset += 1;}
  };
  globalThis.window = {__nsweb:{engine,trace:{}}};
  try {
    disposeAgentRuntime({engine});
    assert.equal(terminated, 1);
    assert.equal(reset, 1);
    assert.equal(engine.byokKey, "");
    assert.equal(engine.routerOverride, "");
    assert.equal(engine.top.llm.apiKey, "");
    assert.equal(globalThis.window.__nsweb, undefined);
  } finally {
    if (originalWindow === undefined) delete globalThis.window;
    else globalThis.window = originalWindow;
  }
});

test("runtime teardown never removes a newer runtime's global handle", () => {
  const originalWindow = globalThis.window;
  const oldEngine = {sandbox:{terminate(){}}, resetHistory(){}};
  const currentEngine = {};
  const handle = {engine:currentEngine};
  globalThis.window = {__nsweb:handle};
  try {
    disposeAgentRuntime({engine:oldEngine});
    assert.equal(globalThis.window.__nsweb, handle);
  } finally {
    if (originalWindow === undefined) delete globalThis.window;
    else globalThis.window = originalWindow;
  }
});
