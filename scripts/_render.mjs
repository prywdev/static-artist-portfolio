/**
 * Deterministic abstract artwork generator.
 *
 * Placeholder images are rendered locally with sharp instead of being fetched
 * from a placeholder service: the build then needs no network, can never be
 * broken by a third party going down, and the same path always produces the
 * same image. Output deliberately imitates the poured-acrylic abstraction of
 * the reference artwork rather than looking like stock photography.
 */
import { createHash } from 'node:crypto';

/** Deterministic PRNG seeded from a string (mulberry32 over a sha1 prefix). */
export function rng(seed) {
  const h = createHash('sha1').update(seed).digest();
  let a = h.readUInt32BE(0) || 1;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Palettes drawn from the reference paintings: molten reds, deep blues,
 * glacial teals, mineral greens, ochres and bone/graphite neutrals.
 */
const PALETTES = [
  { bg: '#1b0507', inks: ['#c2142a', '#f2452f', '#7b0d18', '#f6c445', '#2a0a0c'] },
  { bg: '#04121f', inks: ['#1763b8', '#3fa3e0', '#0a2f5c', '#9fd4f2', '#06202f'] },
  { bg: '#03201d', inks: ['#0f6f5c', '#3fbfa0', '#064036', '#cbe8cf', '#021512'] },
  { bg: '#0d1a24', inks: ['#2b7fc4', '#7fd3e8', '#143a52', '#e7f4f7', '#091520'] },
  { bg: '#1d1407', inks: ['#b9802a', '#e8b84b', '#6b4512', '#f3e0b0', '#140d04'] },
  { bg: '#120410', inks: ['#8e2a6b', '#d5569c', '#4a0f38', '#f0c3dd', '#0b0309'] },
  { bg: '#101010', inks: ['#3a3a3a', '#d8d4cb', '#6e6a62', '#f1ece1', '#050505'] },
  { bg: '#071a0c', inks: ['#2f7d32', '#8fcf5a', '#17401a', '#e3f0c8', '#040f06'] },
  { bg: '#1a0f04', inks: ['#c4471b', '#f08b3a', '#70260c', '#f7d9a8', '#0f0702'] },
  { bg: '#060a18', inks: ['#3b3f9e', '#7a7ee0', '#1b1d52', '#cfd2f5', '#03050c'] },
];

const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
const between = (r, lo, hi) => lo + r() * (hi - lo);

/** One organic blob as an SVG path: a closed loop of smoothed radial points. */
function blobPath(r, cx, cy, radius) {
  const points = 9;
  const coords = [];
  for (let i = 0; i < points; i++) {
    const angle = (i / points) * Math.PI * 2;
    const rad = radius * between(r, 0.45, 1.35);
    coords.push([cx + Math.cos(angle) * rad, cy + Math.sin(angle) * rad * between(r, 0.6, 1.2)]);
  }
  let d = `M ${coords[0][0].toFixed(1)} ${coords[0][1].toFixed(1)}`;
  for (let i = 0; i < coords.length; i++) {
    const cur = coords[i];
    const next = coords[(i + 1) % coords.length];
    const mid = [(cur[0] + next[0]) / 2, (cur[1] + next[1]) / 2];
    d += ` Q ${cur[0].toFixed(1)} ${cur[1].toFixed(1)} ${mid[0].toFixed(1)} ${mid[1].toFixed(1)}`;
  }
  return `${d} Z`;
}

/** Build the SVG for one image. Pure function of (seed, w, h). */
export function artworkSvg(seed, w, h) {
  const r = rng(seed);
  const palette = pick(r, PALETTES);
  const diagonal = Math.hypot(w, h);
  const layers = [];

  // Broad washes: large, heavily blurred fields that set the overall colour.
  const washes = 4 + Math.floor(r() * 3);
  for (let i = 0; i < washes; i++) {
    const cx = between(r, -0.15, 1.15) * w;
    const cy = between(r, -0.15, 1.15) * h;
    layers.push(
      `<path d="${blobPath(r, cx, cy, between(r, 0.28, 0.62) * diagonal)}" fill="${pick(r, palette.inks)}" opacity="${between(r, 0.35, 0.8).toFixed(2)}" filter="url(#soft)"/>`,
    );
  }

  // Pours: tighter shapes with a crisper edge, like paint meeting paint.
  const pours = 5 + Math.floor(r() * 5);
  for (let i = 0; i < pours; i++) {
    const cx = between(r, 0.05, 0.95) * w;
    const cy = between(r, 0.05, 0.95) * h;
    layers.push(
      `<path d="${blobPath(r, cx, cy, between(r, 0.06, 0.22) * diagonal)}" fill="${pick(r, palette.inks)}" opacity="${between(r, 0.55, 1).toFixed(2)}"${r() < 0.45 ? '' : ' filter="url(#medium)"'}/>`,
    );
  }

  // Veins: thin drifting strokes that read as cracks and run-off.
  const veins = 14 + Math.floor(r() * 16);
  for (let i = 0; i < veins; i++) {
    const x0 = between(r, 0, 1) * w;
    const y0 = between(r, 0, 1) * h;
    const d =
      `M ${x0.toFixed(1)} ${y0.toFixed(1)} ` +
      `C ${(x0 + between(r, -0.4, 0.4) * w).toFixed(1)} ${(y0 + between(r, -0.35, 0.35) * h).toFixed(1)}` +
      ` ${(x0 + between(r, -0.5, 0.5) * w).toFixed(1)} ${(y0 + between(r, -0.45, 0.45) * h).toFixed(1)}` +
      ` ${(x0 + between(r, -0.6, 0.6) * w).toFixed(1)} ${(y0 + between(r, -0.55, 0.55) * h).toFixed(1)}`;
    layers.push(
      `<path d="${d}" fill="none" stroke="${pick(r, palette.inks)}" stroke-width="${between(r, 0.6, 3.2).toFixed(1)}" opacity="${between(r, 0.25, 0.75).toFixed(2)}" filter="url(#tight)"/>`,
    );
  }

  // Spatter: fine pigment speckle, the detail that keeps the field from reading flat.
  const specks = 120 + Math.floor(r() * 220);
  const spatter = [];
  for (let i = 0; i < specks; i++) {
    spatter.push(
      `<circle cx="${(r() * w).toFixed(1)}" cy="${(r() * h).toFixed(1)}" r="${between(r, 0.4, diagonal * 0.004).toFixed(2)}" fill="${pick(r, palette.inks)}" opacity="${between(r, 0.15, 0.7).toFixed(2)}"/>`,
    );
  }
  layers.push(...spatter);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <filter id="soft" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="${(diagonal * 0.035).toFixed(1)}"/>
    </filter>
    <filter id="medium" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="${(diagonal * 0.006).toFixed(1)}"/>
    </filter>
    <filter id="tight" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="${(diagonal * 0.0012).toFixed(1)}"/>
    </filter>
  </defs>
  <rect width="${w}" height="${h}" fill="${palette.bg}"/>
  ${layers.join('\n  ')}
</svg>`;
}
