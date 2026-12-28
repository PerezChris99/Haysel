import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtemp, mkdir, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("../scripts/check-agentic-site.mjs", import.meta.url));

async function makeSite({ hocon = "./network.json", includeLinks = true } = {}) {
  const root = await mkdtemp(path.join(tmpdir(), "agentic-site-preflight-"));
  await writeFile(path.join(root, "agent-manifest.json"), JSON.stringify({
    spec_version: "0.2",
    networks: [{ name: "example_network", front_man: "example_agent", hocon }]
  }));
  await writeFile(path.join(root, "network.json"), JSON.stringify({
    max_steps: 8,
    tools: [{ name: "example_agent", tools: ["website_get_status"] }]
  }));
  if (includeLinks) {
    await writeFile(path.join(root, "links.json"), JSON.stringify({
      version: 1,
      networks: { example_network: { sample_peer: "../peer/example_network" } }
    }));
  }
  return root;
}

function runPreflight(directory) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [script, directory], { windowsHide: true });
    let stdout = "";
    let stderr = "";
    child.stdout.setEncoding("utf8").on("data", chunk => { stdout += chunk; });
    child.stderr.setEncoding("utf8").on("data", chunk => { stderr += chunk; });
    child.once("error", reject);
    child.once("close", code => resolve({ code, stdout, stderr }));
  });
}

test("agent-site preflight accepts a valid local manifest, network and links file", async () => {
  const root = await makeSite();
  try {
    const result = await runPreflight(root);
    assert.equal(result.code, 0, result.stderr);
    assert.match(result.stdout, /preflight passed for 1 network/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("agent-site preflight rejects a network path that escapes the public directory", async () => {
  const root = await makeSite({ hocon: "../outside.json" });
  try {
    const result = await runPreflight(root);
    assert.equal(result.code, 1);
    assert.match(result.stderr, /escapes the supplied site directory/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("agent-site preflight rejects a missing links file", async () => {
  const root = await makeSite({ includeLinks: false });
  try {
    const result = await runPreflight(root);
    assert.equal(result.code, 1);
    assert.match(result.stderr, /links.json is missing/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
