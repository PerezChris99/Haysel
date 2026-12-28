import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";

const read=path=>readFile(new URL(path,import.meta.url),"utf8");

test("shared Farm and Haul agent components delegate runtime ownership to the shared hook",async()=>{
  const component=await read("../shared/components/AgentWidget.jsx");
  const hook=await read("../shared/hooks/useAgentRuntime.js");

  assert.match(component,/import\s+\{\s*useAgentRuntime\s*\}\s+from\s+["']@shared\/hooks\/useAgentRuntime\.js["']/);
  assert.match(component,/const\s+\{\s*state\s*,\s*detail\s*,\s*mountRef\s*\}\s*=\s*useAgentRuntime\(\)/);
  assert.match(component,/<div ref=\{mountRef\} id=\{mountId\} className="agent-mount" aria-label=\{title\}\/\>/);
  assert.doesNotMatch(component,/\bboot\s*\(/,"the presentation component must not create a second runtime instance");

  assert.match(hook,/const mountRef\s*=\s*useRef\(null\)/);
  assert.match(hook,/const bootPromiseRef\s*=\s*useRef\(null\)/);
  assert.match(hook,/boot\(mount\)/,"the shared hook must pass the actual DOM element to the runtime");
  assert.match(hook,/disposeAgentRuntime\(instance\)/,"the shared hook must dispose the runtime on late resolution or unmount");
  assert.match(hook,/queueMicrotask/,"cleanup must allow React StrictMode's replacement effect to reclaim the boot");
  assert.match(hook,/return\s*\(\)\s*=>\s*\{/,"the hook must register effect cleanup");
  assert.doesNotMatch(hook,/boot\(\s*#mountId\s*\)/);
  assert.ok(component.indexOf("Loading the browser agent")<component.indexOf('className="agent-mount"'),"React loading UI must remain outside the runtime-owned mount");
});

test("Market agent component delegates runtime ownership to the shared hook",async()=>{
  const component=await read("../sites/market/src/components/AgentAssistant.jsx");
  const hook=await read("../shared/hooks/useAgentRuntime.js");

  assert.match(component,/import\s+\{\s*useAgentRuntime\s*\}\s+from\s+["']@shared\/hooks\/useAgentRuntime\.js["']/);
  assert.match(component,/const\s+\{\s*state\s*,\s*detail\s*,\s*mountRef\s*\}\s*=\s*useAgentRuntime\(\)/);
  assert.match(component,/<div ref=\{mountRef\} id="haysel-agent" className="agent-mount" aria-label="Haysel Market live agent"\/>/);
  assert.doesNotMatch(component,/\bboot\s*\(/,"Market must use the same single shared runtime lifecycle hook");
  assert.match(hook,/boot\(mount\)/);
  assert.match(hook,/disposeAgentRuntime\(instance\)/);
  assert.doesNotMatch(component,/boot\("#haysel-agent"\)/);
  assert.ok(component.indexOf("Loading the browser agent")<component.indexOf('className="agent-mount"'),"React loading UI must remain outside the runtime-owned mount");
});
