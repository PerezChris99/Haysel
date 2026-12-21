import { createHash } from "node:crypto";
import { mkdir, writeFile, readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const lock = JSON.parse(await readFile(resolve(root, "scripts/runtime-lock.json"), "utf8"));
const targets = process.argv.slice(2).filter(Boolean);
const sites = targets.length ? targets : ["market", "farm", "haul"];
const valid = new Set(["market", "farm", "haul"]);
if (sites.some(site => !valid.has(site))) throw new Error("Site must be market, farm or haul.");
const base = `https://raw.githubusercontent.com/cognizant-ai-lab/nsdeploy/${lock.ref}/${lock.sourcePath}/`;

for (const site of sites) {
  const destination = resolve(root, "sites", site, "public", "runtime");
  await mkdir(destination, { recursive: true });
  for (const [relative, expectedBlobSha] of lock.files) {
    const response = await fetch(new URL(relative.split("/").map(encodeURIComponent).join("/"), base));
    if (!response.ok) throw new Error(`Runtime download failed: ${relative} (${response.status})`);
    const bytes = Buffer.from(await response.arrayBuffer());
    const header = Buffer.from(`blob ${bytes.length}\0`);
    const actual = createHash("sha1").update(header).update(bytes).digest("hex");
    if (actual !== expectedBlobSha) throw new Error(`Runtime integrity check failed: ${relative}`);
    const target = resolve(destination, relative);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, bytes);
  }
  console.log(`Verified and vendored ${lock.files.length} official runtime files into sites/${site}/public/runtime`);
}
