import { defineCollection } from 'astro:content';
import { z } from 'zod';
import { glob, file } from 'astro/loaders';

/**
 * Content contract. Every page reads from here; nothing is hardcoded in a
 * component. Files live at `<collection>/<locale>/<slug>.md`, and the same
 * `slug` in `en/` and `es/` marks two translations of one entry — that pairing
 * is what powers the language switch and the hreflang tags.
 */

/**
 * Keep the locale directory in the entry id, so `en/lava` and `es/lava` are two
 * distinct entries. The glob loader's default id generator drops the directory
 * and the two translations would silently collide into one.
 */
const localeId = ({ entry }: { entry: string }) => entry.replace(/\.md$/, '');

/** A single artwork: image + the specs shown under it and inside the lightbox. */
const artwork = z.object({
  title: z.string(),
  /** Root-relative path under /public, e.g. /images/artworks/lava.jpg */
  image: z.string().startsWith('/images/'),
  /** Descriptive alt text, written per locale. Never auto-generated. */
  alt: z.string().min(10),
  /** Human readable, e.g. "120cm x 120cm" */
  dimensions: z.string(),
  /** e.g. "Acrylic on canvas" — optional for exhibition works */
  material: z.string().optional(),
  year: z.number().int().optional(),
});

export type Artwork = z.infer<typeof artwork>;

const exhibitions = defineCollection({
  loader: glob({
    pattern: '*/*.md',
    base: './src/content/exhibitions',
    generateId: localeId,
  }),
  schema: z.object({
    /** Shared across locales — links the translations. */
    slug: z.string().regex(/^[a-z0-9-]+$/),
    title: z.string(),
    /** Meta description. Required so no page can ship without one. */
    description: z.string().min(50).max(160),
    venue: z.string(),
    city: z.string(),
    /** Machine-readable date, used for sorting and JSON-LD startDate. */
    date: z.coerce.date(),
    /** Pre-formatted, locale-specific date label shown to visitors. */
    dateLabel: z.string(),
    cover: z.string().startsWith('/images/'),
    coverAlt: z.string().min(10),
    /** Exhibition poster, floated beside the curatorial text. */
    poster: z.string().startsWith('/images/').optional(),
    posterAlt: z.string().min(10).optional(),
    /** Shown in the home slideshow. */
    featured: z.boolean().default(false),
    /** Lower comes first in the catalogue grid. */
    order: z.number().int(),
    /** e.g. "César Portilla" — rendered as "Text by: …" */
    credit: z.string().optional(),
    works: z.array(artwork).default([]),
  }),
});

const albums = defineCollection({
  loader: glob({
    pattern: '*/*.md',
    base: './src/content/albums',
    generateId: localeId,
  }),
  schema: z.object({
    slug: z.string().regex(/^[a-z0-9-]+$/),
    title: z.string(),
    description: z.string().min(50).max(160),
    cover: z.string().startsWith('/images/'),
    coverAlt: z.string().min(10),
    order: z.number().int(),
    paintings: z.array(artwork).min(1),
  }),
});

/** Standalone text pages (biography). Body is Markdown. */
const pages = defineCollection({
  loader: glob({
    pattern: '*/*.md',
    base: './src/content/pages',
    generateId: localeId,
  }),
  schema: z.object({
    slug: z.string().regex(/^[a-z0-9-]+$/),
    title: z.string(),
    description: z.string().min(50).max(160),
    banner: z.string().startsWith('/images/').optional(),
    bannerAlt: z.string().min(10).optional(),
    /** Right-hand column of the two-column biography layout. */
    columnTwo: z.array(z.string()).default([]),
    pullQuote: z.string().optional(),
    signature: z.string().optional(),
  }),
});

/** Site-wide identity. One entry, id `site`. */
const settings = defineCollection({
  loader: file('./src/content/site.json', {
    parser: (text) => ({ site: JSON.parse(text) }),
  }),
  schema: z.object({
    artistName: z.string(),
    wordmark: z.string(),
    tagline: z.record(z.string(), z.string()),
    copyrightFrom: z.number().int(),
    /** Exact string required by the brief, rendered on the left of the footer. */
    studioCredit: z.string(),
    studioUrl: z.url().optional(),
    defaultOgImage: z.string().startsWith('/images/'),
    social: z
      .array(
        z.object({
          network: z.string(),
          handle: z.string(),
          url: z.url(),
        }),
      )
      .default([]),
  }),
});

export const collections = { exhibitions, albums, pages, settings };
