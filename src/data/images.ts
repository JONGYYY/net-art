/**
 * Image sourcing.
 *
 * We pull real photos from the internet so the CAPTCHA feels authentic:
 *  - loremflickr.com  -> keyword based photos (traffic lights, faces, homes…)
 *  - picsum.photos    -> stable abstract/random photography
 *
 * Every url uses a fixed "lock"/seed so a given tile always shows the same
 * image across renders (important once tiles start to mean something).
 * If a remote image fails to load, the <TileImage> component falls back to a
 * generated gradient so the grid never breaks.
 */

export function flickr(keywords: string, lock: number, size = 300): string {
  const kw = encodeURIComponent(keywords);
  return `https://loremflickr.com/${size}/${size}/${kw}?lock=${lock}`;
}

export function picsum(seed: number | string, size = 300): string {
  return `https://picsum.photos/seed/${seed}/${size}/${size}`;
}

/** deterministic pastel-ish gradient fallback from any string */
export function fallbackGradient(seed: string): string {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) % 360;
  const h2 = (h + 40) % 360;
  return `linear-gradient(135deg, hsl(${h} 45% 62%), hsl(${h2} 40% 40%))`;
}
