#!/usr/bin/env node
/**
 * Generates deterministic placeholder artwork for every image path referenced
 * by the content collections. Run with `pnpm images` (add `--force` to
 * regenerate files that already exist).
 *
 * The list of images is derived from the Markdown frontmatter and site.json,
 * so it can never drift from the content. Images are rendered locally with
 * sharp rather than fetched from a placeholder service, so the build needs no
 * network and cannot be broken by a third party going down.
 */
import { readdir, readFile, writeFile, mkdir, access } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { artworkSvg, rng } from './_render.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONTENT = path.join(ROOT, 'src', 'content');
const PUBLIC_IMAGES = path.join(ROOT, 'public', 'images');
const FORCE = process.argv.includes('--force');
const CONCURRENCY = 4;
const JPEG_QUALITY = 82;

const SIZES = {
  slide: [2400, 1350],
  og: [1200, 630],
  poster: [1000, 1400],
  square: [1400, 1400],
};

/** Choose a size from the field name and the collection it came from. */
function sizeFor(key, collection, imagePath) {
  if (key === 'og') return SIZES.og;
  if (key === 'banner') return SIZES.slide;
  if (key === 'poster') return SIZES.poster;
  if (key === 'cover' && collection === 'exhibitions') return SIZES.slide;
  if (imagePath.startsWith('/images/og/')) return SIZES.og;
  return SIZES.square;
}

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full)));
    else if (entry.name.endsWith('.md')) out.push(full);
  }
  return out;
}

/** Collect { imagePath -> [w, h] } from content frontmatter and site.json. */
async function collectImages() {
  const found = new Map();
  const add = (imagePath, size) => {
    if (!found.has(imagePath)) found.set(imagePath, size);
  };
  const re = /^\s*(?:-\s+)?(cover|poster|image|banner):\s*"?([^"\s]+)"?\s*$/gm;

  for (const collection of ['exhibitions', 'albums', 'pages']) {
    const dir = path.join(CONTENT, collection);
    for (const file of await walk(dir)) {
      const text = await readFile(file, 'utf8');
      const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
      if (!match) continue;
      for (const m of match[1].matchAll(re)) {
        const [, key, value] = m;
        if (!value.startsWith('/images/')) {
          throw new Error(`${file}: ${key} must start with /images/ (got ${value})`);
        }
        add(value, sizeFor(key, collection, value));
      }
    }
  }

  const site = JSON.parse(await readFile(path.join(CONTENT, 'site.json'), 'utf8'));
  if (site.defaultOgImage) add(site.defaultOgImage, sizeFor('og', 'site', site.defaultOgImage));
  return found;
}

/** Stable seed from the image's own path, e.g. albums-earth-speaks-01 */
function seedFor(imagePath) {
  const slug = imagePath
    .replace(/^\/images\//, '')
    .replace(/\.[a-z0-9]+$/i, '')
    .replace(/[^a-z0-9]+/gi, '-')
    .toLowerCase();
  const hash = createHash('sha1').update(imagePath).digest('hex').slice(0, 6);
  return `${slug}-${hash}`;
}

/** Resolve a /images/... path to disk, refusing anything outside public/images. */
function targetFor(imagePath) {
  const target = path.resolve(ROOT, 'public', imagePath.replace(/^\//, ''));
  const rel = path.relative(PUBLIC_IMAGES, target);
  if (!imagePath.startsWith('/images/') || rel.startsWith('..') || path.isAbsolute(rel)) {
    throw new Error(`Refusing to write outside public/images: ${imagePath}`);
  }
  return target;
}

async function exists(p) {
  try {
    await access(p);
    return true;
  } catch {
    return false;
  }
}

/**
 * Monochrome noise tile, composited in overlay to give the flat vector fields
 * a canvas-like tooth. Generated here because librsvg ignores feTurbulence
 * combined with mix-blend-mode.
 */
function grainBuffer(seed, w, h) {
  const r = rng(`grain:${seed}`);
  const data = Buffer.allocUnsafe(w * h);
  for (let i = 0; i < data.length; i++) {
    data[i] = 108 + Math.floor(r() * 40);
  }
  return sharp(data, { raw: { width: w, height: h, channels: 1 } })
    .toColourspace('b-w')
    .png();
}

/** Render one placeholder image. Pure function of (seed, w, h). */
async function render(seed, w, h) {
  const svg = Buffer.from(artworkSvg(seed, w, h));
  const base = await sharp(svg, { density: 96 }).png().toBuffer();
  const grain = await grainBuffer(seed, w, h).toBuffer();
  return sharp(base)
    .composite([{ input: grain, blend: 'overlay' }])
    .modulate({ saturation: 1.08 })
    .jpeg({ quality: JPEG_QUALITY, mozjpeg: true, chromaSubsampling: '4:4:4' })
    .toBuffer();
}

async function main() {
  const images = await collectImages();
  const stats = { rendered: 0, skipped: 0, failed: 0 };
  const queue = [...images.entries()];

  async function worker() {
    while (queue.length) {
      const [imagePath, [w, h]] = queue.shift();
      try {
        const target = targetFor(imagePath);
        if (!FORCE && (await exists(target))) {
          stats.skipped++;
          continue;
        }
        const data = await render(seedFor(imagePath), w, h);
        await mkdir(path.dirname(target), { recursive: true });
        await writeFile(target, data);
        stats.rendered++;
        console.log(`  ok  ${imagePath} (${w}x${h})`);
      } catch (err) {
        stats.failed++;
        console.error(`  FAIL ${imagePath}: ${err.message}`);
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  console.log(
    `\n${images.size} images referenced: ${stats.rendered} rendered, ${stats.skipped} skipped, ${stats.failed} failed`,
  );
  if (stats.failed > 0) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
