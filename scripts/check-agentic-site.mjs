#!/usr/bin/env node
/**
 * Local preflight for a published Open Agentic Web site directory.
 *
 * This checks local JSON/file structure only. It does not prove HTTPS, CORS,
 * browser execution, provider access, peer consent or Stage 1 conformance.
 */
import { access, readFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const input = process.argv[2];
if (!input || process.argv.length > 3) {
  console.error("Usage: node scripts/check-agentic-site.mjs <public-site-directory>");
  process.exit(2);
}

const root = path.resolve(input);
const errors = [];
const warnings = [];
const check = (ok, message) => { if (!ok) errors.push(message); };
const exists = async (file) => {
  try { await access(file); return true; } catch { return false; }
};
const readJson = async (file, label) => {
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch (error) {
    errors.push(`${label}: could not read valid JSON (${error.message})`);
    return null;
  }
};
const resolveLocalFile = (relativePath, label) => {
  if (typeof relativePath !== "string" || !relativePath.trim()) {
    errors.push(`${label}: expected a non-empty network file path`);
    return null;
  }
  if (/^https?:\/\//i.test(relativePath)) {
    warnings.push(`${label}: points to a remote network file; this local preflight cannot fetch it`);
    return null;
  }
  if (path.isAbsolute(relativePath)) {
    errors.push(`${label}: absolute local paths are not allowed`);
    return null;
  }
  const target = path.resolve(root, relativePath);
  const relative = path.relative(root, target);
  if (!relative || relative.startsWith("..") || path.isAbsolute(relative)) {
    errors.push(`${label}: network path escapes the supplied site directory`);
    return null;
  }
  return target;
};

const manifestPath = path.join(root, "agent-manifest.json");
const linksPath = path.join(root, "links.json");
check(await exists(manifestPath), "agent-manifest.json is missing");
check(await exists(linksPath), "links.json is missing");
const manifest = await readJson(manifestPath, "agent-manifest.json");
const links = await readJson(linksPath, "links.json");

if (manifest) {
  check(manifest.spec_version === "0.2", "manifest spec_version must be 0.2 for the hackathon MVP profile");
  check(Array.isArray(manifest.networks) && manifest.networks.length > 0, "manifest must publish at least one network");
  for (const entry of manifest.networks || []) {
    const label = `network ${String(entry?.name || "(unnamed)")}`;
    check(typeof entry?.name === "string" && entry.name.length > 0, `${label}: name is required`);
    check(typeof entry?.front_man === "string" && entry.front_man.length > 0, `${label}: front_man is required`);
    const networkPath = resolveLocalFile(entry?.hocon, `${label}.hocon`);
    if (!networkPath) continue;
    check(await exists(networkPath), `${label}: resolved network file is missing`);
    if (!(await exists(networkPath))) continue;
    const network = await readJson(networkPath, `${label} network file`);
    if (!network) continue;
    check(Array.isArray(network.tools), `${label}: network file must contain a tools array`);
    check((network.tools || []).some(agent => agent?.name === entry.front_man), `${label}: front_man is not declared in network.tools`);
    check(Number.isInteger(network.max_steps) && network.max_steps > 0, `${label}: network max_steps must be a positive integer`);
  }
}
if (links) {
  check(links.version === 1, "links.json version must be 1");
  check(links.networks && typeof links.networks === "object" && !Array.isArray(links.networks), "links.json networks must be an object");
  for (const [networkName, bindings] of Object.entries(links.networks || {})) {
    check(bindings && typeof bindings === "object" && !Array.isArray(bindings), `links.json ${networkName} must be an object`);
    for (const [alias, value] of Object.entries(bindings || {})) {
      check(typeof value === "string" && value.trim().length > 0, `links.json ${networkName}.${alias} must be a non-empty URL/path string`);
      if (typeof value === "string" && value.trim()) {
        const isRelative = value.startsWith("./") || value.startsWith("/");
        if (!isRelative) {
          try {
            const url = new URL(value);
            check(url.protocol === "https:" || url.protocol === "http:", `links.json ${networkName}.${alias} must use HTTP(S)`);
          } catch {
            errors.push(`links.json ${networkName}.${alias} is not a valid URL or relative path`);
          }
        }
      }
    }
  }
}

if (errors.length) {
  console.error(`Local agent-site preflight found ${errors.length} error(s):`);
  for (const error of errors) console.error(`- ${error}`);
  for (const warning of warnings) console.warn(`WARN: ${warning}`);
  process.exitCode = 1;
} else {
  console.log(`Local agent-site preflight passed for ${manifest.networks.length} network(s).`);
  for (const warning of warnings) console.warn(`WARN: ${warning}`);
  console.log("This is a local structure check only; run the official Stage 1 checker against the public HTTPS site.");
}
