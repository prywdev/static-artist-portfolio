import { getCollection, getEntry, type CollectionEntry } from "astro:content";
import type { Locale } from "~/i18n/routes";
import { LOCALES } from "~/i18n/routes";

/**
 * Thin, typed accessors over the content collections. Pages use these instead
 * of calling getCollection directly, so the `<locale>/<slug>` id convention
 * lives in exactly one place.
 */

type Localized = "exhibitions" | "albums" | "pages";

function entryLocale(id: string): Locale | undefined {
  const first = id.split("/")[0];
  return LOCALES.find((l) => l === first);
}

async function byLocale<C extends Localized>(
  collection: C,
  locale: Locale,
): Promise<CollectionEntry<C>[]> {
  const all = await getCollection(collection);
  return all.filter((entry) => entryLocale(entry.id) === locale);
}

export async function getExhibitions(locale: Locale) {
  const entries = await byLocale("exhibitions", locale);
  return entries.sort((a, b) => a.data.order - b.data.order);
}

export async function getFeaturedExhibitions(locale: Locale) {
  return (await getExhibitions(locale)).filter((e) => e.data.featured);
}

export async function getExhibition(locale: Locale, slug: string) {
  return getEntry("exhibitions", `${locale}/${slug}`);
}

export async function getAlbums(locale: Locale) {
  const entries = await byLocale("albums", locale);
  return entries.sort((a, b) => a.data.order - b.data.order);
}

export async function getAlbum(locale: Locale, slug: string) {
  return getEntry("albums", `${locale}/${slug}`);
}

export async function getPage(locale: Locale, slug: string) {
  return getEntry("pages", `${locale}/${slug}`);
}

/** Site identity, shared by header, footer, SEO and JSON-LD. */
export async function getSite() {
  const entry = await getEntry("settings", "site");
  if (!entry) throw new Error("Missing src/content/site.json");
  return entry.data;
}

/** Copyright range, e.g. "1990-2026". Never a hardcoded year. */
export function copyrightRange(from: number, now: Date = new Date()): string {
  const to = now.getUTCFullYear();
  return to > from ? `${from} / ${to}` : String(from);
}

/**
 * getStaticPaths helper: one route per locale/slug pair of a collection.
 * `localeForRoute` restricts the output to the routes of a single locale,
 * because EN and ES live under different page files.
 */
export async function slugPathsFor(
  collection: "exhibitions" | "albums",
  locale: Locale,
) {
  const entries = await byLocale(collection, locale);
  return entries.map((entry) => ({
    params: { slug: entry.data.slug },
    props: { entry },
  }));
}
