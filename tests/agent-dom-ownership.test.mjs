import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";

const read=path=>readFile(new URL(path,import.meta.url),"utf8");

test("shared Farm and Haul agent mounts are exclusively owned by the browser runtime",async()=>{
  const source=await read("../shared/components/AgentWidget.jsx");
  assert.match(source,/const mountRef=useRef\(null\)/);
  assert.match(source,/boot\(mount\)/);
  assert.match(source,/bootPromiseRef\.current/);
  assert.match(source,/<div ref=\{mountRef\} id=\{mountId\} className="agent-mount" aria-label=\{title\}\/\>/);
  assert.doesNotMatch(source,/boot\(\s*`#\$\{mountId\}`\s*\)/);
  assert.ok(source.indexOf("Loading the browser agent")<source.indexOf('className="agent-mount"'),"React loading UI must remain outside the runtime-owned mount");
});

test("Market agent mount is exclusively owned by the browser runtime",async()=>{
  const source=await read("../sites/market/src/components/AgentAssistant.jsx");
  assert.match(source,/const mountRef=useRef\(null\)/);
  assert.match(source,/boot\(mount\)/);
  assert.match(source,/bootPromiseRef\.current/);
  assert.match(source,/<div ref={mountRef} id="haysel-agent" className="agent-mount" aria-label="Haysel Market live agent"\/>/);
  assert.doesNotMatch(source,/boot\("#haysel-agent"\)/);
  assert.ok(source.indexOf("Loading the browser agent")<source.indexOf('className="agent-mount"'),"React loading UI must remain outside the runtime-owned mount");
});
