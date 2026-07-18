/**
 * Downloads every image referenced by src/data/images.manifest.json into
 * public/img/<id>.jpg so the app can serve them locally (fast, offline,
 * always available). Run once with:
 *
 *   node scripts/fetch-images.mjs
 *
 * Sources:
 *   - keyworded photos  -> Openverse API (real Creative Commons photos that
 *                          actually match the label, served from staticflickr)
 *   - "__abstract__"    -> picsum.photos
 *   - last-resort        -> picsum.photos, so a tile is never missing
 *
 * Runs sequentially with pacing so the APIs don't rate-limit us. Existing
 * files are skipped unless you pass --force.
 */

import { readFile, mkdir, writeFile, access } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const manifestPath = join(root, "src", "data", "images.manifest.json");
const outDir = join(root, "public", "img");

const FORCE = process.argv.includes("--force");
const SIZE = 500;
// gentle by default so loremflickr does not rate-limit (HTTP 500) us.
const CONCURRENCY = Number(process.env.CONCURRENCY ?? 1);
const MAX_RETRIES = 3;
const PACE_MS = 700; // pause between requests per worker

const picsumUrl = (id) => `https://picsum.photos/seed/${id}/${SIZE}/${SIZE}`;
const openverseSearch = (q) =>
  `https://api.openverse.org/v1/images/?q=${encodeURIComponent(
    q.replace(/,/g, " ")
  )}&page_size=20&mature=false`;

// stable per-id number so re-runs fetch the same photo
function hash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h) % 100000;
}

const exists = (p) =>
  access(p).then(
    () => true,
    () => false
  );
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchBuf(url) {
  const res = await fetch(url, {
    redirect: "follow",
    signal: AbortSignal.timeout(20000),
    headers: { "User-Agent": "Mozilla/5.0 net-art-fetch" },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 1024) throw new Error(`too small (${buf.length}b)`);
  return buf;
}

async function fetchJson(url) {
  const res = await fetch(url, {
    signal: AbortSignal.timeout(20000),
    headers: { "User-Agent": "Mozilla/5.0 net-art-fetch", Accept: "application/json" },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

/** Search Openverse and return an ordered list of candidate image urls. */
async function openverseCandidates(id, q) {
  const data = await fetchJson(openverseSearch(q));
  const results = (data.results ?? []).map((r) => r.url).filter(Boolean);
  if (!results.length) return [];
  // rotate the list by a stable per-id offset so repeated keywords differ
  const off = hash(id) % results.length;
  return [...results.slice(off), ...results.slice(0, off)];
}

async function download(id, q) {
  const out = join(outDir, `${id}.jpg`);
  if (!FORCE && (await exists(out))) return { id, status: "skip" };

  const abstract = q === "__abstract__";
  let lastErr;

  // Preferred: a real, matching photo via Openverse.
  if (!abstract) {
    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
      try {
        const candidates = await openverseCandidates(id, q);
        for (const url of candidates.slice(0, 5)) {
          try {
            const buf = await fetchBuf(url);
            await writeFile(out, buf);
            return { id, status: "ok", bytes: buf.length };
          } catch (err) {
            lastErr = err; // try next candidate url
          }
        }
        throw lastErr ?? new Error("no usable candidates");
      } catch (err) {
        lastErr = err;
        await sleep(1200 * attempt);
      }
    }
  }

  // Guaranteed fallback: picsum (very reliable) so a tile is never missing.
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const buf = await fetchBuf(picsumUrl(id));
      await writeFile(out, buf);
      return { id, status: abstract ? "ok" : "picsum", bytes: buf.length };
    } catch (err) {
      lastErr = err;
      await sleep(1000 * attempt);
    }
  }

  return { id, status: "fail", error: String(lastErr) };
}

async function run() {
  const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  await mkdir(outDir, { recursive: true });

  const jobs = Object.entries(manifest).map(([id, m]) => ({ id, q: m.q }));
  const results = [];
  let cursor = 0;

  async function worker() {
    while (cursor < jobs.length) {
      const { id, q } = jobs[cursor++];
      const r = await download(id, q);
      results.push(r);
      const tag =
        r.status === "ok"
          ? `ok ${(r.bytes / 1024).toFixed(0)}kb`
          : r.status === "picsum"
            ? `picsum-fallback ${(r.bytes / 1024).toFixed(0)}kb`
            : r.status === "skip"
              ? "skip (exists)"
              : `FAIL ${r.error}`;
      console.log(`  ${id.padEnd(5)} ${q.padEnd(22)} -> ${tag}`);
      await sleep(PACE_MS);
    }
  }

  console.log(`Fetching ${jobs.length} images into public/img/ ...`);
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));

  const ok = results.filter((r) => r.status === "ok").length;
  const pic = results.filter((r) => r.status === "picsum").length;
  const skip = results.filter((r) => r.status === "skip").length;
  const fail = results.filter((r) => r.status === "fail");
  console.log(
    `\nDone. ${ok} downloaded, ${pic} picsum-fallback, ${skip} skipped, ${fail.length} failed.`
  );
  if (fail.length) {
    console.log("Failed ids:", fail.map((f) => f.id).join(", "));
    console.log("Re-run the script to retry just the missing ones.");
    process.exitCode = 1;
  }
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
