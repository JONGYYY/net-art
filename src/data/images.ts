import manifest from "./images.manifest.json";
import type { Tile } from "../types";

/**
 * Image sourcing.
 *
 * Images are bundled locally under `public/img/<id>.jpg` and served from the
 * app's own origin, so they always load instantly, work offline, and reliably
 * match their labels. The photos are fetched once (at setup) by
 * `scripts/fetch-images.mjs`, which reads the same `images.manifest.json`.
 *
 * If a local file is ever missing, <TileImage> falls back to a generated
 * gradient so a grid never breaks.
 */

type ManifestEntry = { q: string; alt: string; correct?: boolean };
const entries = manifest as Record<string, ManifestEntry>;

/** Build a tile from a manifest id (e.g. "tl1"). */
export function img(id: string): Tile {
  const m = entries[id];
  if (!m) {
    // authoring guard: surfaces a typo'd id as a visible gradient tile
    return { src: "", alt: id };
  }
  return {
    src: `${import.meta.env.BASE_URL}img/${id}.jpg`,
    alt: m.alt,
    correct: m.correct ?? false,
  };
}

/** deterministic pastel-ish gradient fallback from any string */
export function fallbackGradient(seed: string): string {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) % 360;
  const h2 = (h + 40) % 360;
  return `linear-gradient(135deg, hsl(${h} 45% 62%), hsl(${h2} 40% 40%))`;
}
