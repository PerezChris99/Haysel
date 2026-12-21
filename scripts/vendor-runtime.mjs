import { createHash } from "node:crypto";
import { access, copyFile, mkdir, readFile, rename, rm, unlink, writeFile } from "node:fs/promises";
import { dirname, isAbsolute, join, relative as relativePath, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const lock = JSON.parse(await readFile(resolve(root, "scripts/runtime-lock.json"), "utf8"));
const requestedSites = process.argv.slice(2).filter(Boolean);
const validSites = new Set(["market", "farm", "haul"]);
const sites = requestedSites.length ? [...new Set(requestedSites)] : ["market", "farm", "haul"];

if (!Array.isArray(lock.files) || lock.files.length !== 38) {
  throw new Error("Runtime lock must contain exactly 38 pinned files.");
}
if (sites.some(site => !validSites.has(site))) {
  throw new Error("Site must be market, farm or haul.");
}
for (const [file, sha] of lock.files) {
  if (typeof file !== "string" || !/^[a-f0-9]{40}$/i.test(sha)) {
    throw new Error("Runtime lock contains an invalid file path or Git blob SHA.");
  }
}

const base = `https://raw.githubusercontent.com/cognizant-ai-lab/nsdeploy/${lock.ref}/${lock.sourcePath}/`;
const cacheRoot = resolve(root, "node_modules", ".cache", "haysel-nsdeploy-runtime", lock.ref);
const retries = 4;
const requestTimeoutMs = 25_000;
const downloads = { count: 0 };

function resolveInside(directory, relative) {
  if (!relative || isAbsolute(relative) || relative.split(/[\\/]/).includes("..")) {
    throw new Error(`Unsafe runtime path: ${relative}`);
  }
  const target = resolve(directory, relative);
  const fromRoot = relativePath(directory, target);
  if (!fromRoot || fromRoot === ".." || fromRoot.startsWith(`..${sep}`) || isAbsolute(fromRoot)) {
    throw new Error(`Runtime path escapes its destination: ${relative}`);
  }
  return target;
}

function gitBlobSha(bytes) {
  const header = Buffer.from(`blob ${bytes.length}\\0`);
  return createHash("sha1").update(header).update(bytes).digest("hex");
}

async function verifiedCacheBytes(path, expectedSha) {
  try {
    const bytes = await readFile(path);
    return gitBlobSha(bytes) === expectedSha ? bytes : null;
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
}

const pause = ms => new Promise(resolveDelay => setTimeout(resolveDelay, ms));

async function ensureCached(relative, expectedSha) {
  const cacheFile = resolveInside(cacheRoot, relative);
  let bytes = await verifiedCacheBytes(cacheFile, expectedSha);
  if (bytes) return false;

  await unlink(cacheFile).catch(error => {
    if (error.code !== "ENOENT") throw error;
  });

  const url = new URL(relative.split("/").map(encodeURIComponent).join("/"), base);
  let lastError;

  for (let attempt = 1; attempt <= retries; attempt += 1) {
    const tempFile = `${cacheFile}.tmp-${process.pid}-${attempt}`;
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(requestTimeoutMs) });
      if (!response.ok) {
        const retryable = response.status === 408 || response.status === 429 || response.status >= 500;
        const error = new Error(`HTTP ${response.status} while fetching ${relative}`);
        error.fatal = !retryable;
        const retryAfter = Number(response.headers.get("retry-after"));
        error.retryAfterMs = Number.isFinite(retryAfter) && retryAfter > 0 ? Math.min(retryAfter * 1000, 10_000) : 0;
        throw error;
      }

      bytes = Buffer.from(await response.arrayBuffer());
      const actualSha = gitBlobSha(bytes);
      if (actualSha !== expectedSha) {
        const error = new Error(`Integrity check failed for ${relative}: expected ${expectedSha}, received ${actualSha}`);
        error.fatal = true;
        throw error;
      }

      await mkdir(dirname(cacheFile), { recursive: true });
      await writeFile(tempFile, bytes);
      await rename(tempFile, cacheFile);
      downloads.count += 1;
      return true;
    } catch (error) {
      lastError = error;
      await unlink(tempFile).catch(() => {});
      if (error.fatal || attempt === retries) {
        throw new Error(`Unable to vendor pinned nsDeploy runtime file ${relative} after ${attempt} attempt(s): ${error.message}`, { cause: error });
      }
      const delayMs = Math.max(error.retryAfterMs || 0, 350 * (2 ** (attempt - 1)));
      console.warn(`Retrying runtime download for ${relative} in ${delayMs}ms (attempt ${attempt + 1}/${retries}).`);
      await pause(delayMs);
    }
  }

  throw new Error(`Runtime download failed for ${relative}: ${lastError?.message || "unknown error"}`);
}

async function mapLimit(items, limit, task) {
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const index = next;
      next += 1;
      await task(items[index]);
    }
  });
  await Promise.all(workers);
}

for (const site of sites) {
  const destination = resolve(root, "sites", site, "public", "runtime");
  await rm(destination, { recursive: true, force: true });
  await mkdir(destination, { recursive: true });

  await mapLimit(lock.files, 5, async ([relative, expectedSha]) => {
    await ensureCached(relative, expectedSha);
    const source = resolveInside(cacheRoot, relative);
    const target = resolveInside(destination, relative);
    await mkdir(dirname(target), { recursive: true });
    await copyFile(source, target);
  });

  console.log(`Verified and vendored ${lock.files.length} pinned nsDeploy runtime files into sites/${site}/public/runtime.`);
}

console.log(`Runtime downloads this run: ${downloads.count}; reusable cache: ${cacheRoot}`);
