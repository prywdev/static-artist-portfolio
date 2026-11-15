/**
 * Single source of truth for locales and URL segments.
 * No component may build a localized href by hand — always use `path()`.
 */

export const LOCALES = ['en', 'es'] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'en';

/** BCP-47 tags used in <html lang>, hreflang and og:locale. */
export const LOCALE_TAGS: Record<Locale, string> = {
  en: 'en',
  es: 'es',
};

export const OG_LOCALES: Record<Locale, string> = {
  en: 'en_US',
  es: 'es_ES',
};

export const LOCALE_LABELS: Record<Locale, string> = {
  en: 'EN',
  es: 'ES',
};

/** Route keys and their URL segment per locale. `home` is the empty segment. */
export const ROUTES = {
  home: { en: '', es: '' },
  exhibitions: { en: 'exhibitions', es: 'exhibiciones' },
  paintings: { en: 'paintings', es: 'pinturas' },
  biography: { en: 'biography', es: 'biografia' },
  contact: { en: 'contact', es: 'contacto' },
} as const satisfies Record<string, Record<Locale, string>>;

export type RouteKey = keyof typeof ROUTES;

/** Route keys that appear in the main navigation, in order. */
export const NAV_ORDER = [
  'home',
  'exhibitions',
  'paintings',
  'biography',
  'contact',
] as const satisfies readonly RouteKey[];

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

/**
 * Build a root-relative path.
 *   path('exhibitions', 'en')            -> '/exhibitions'
 *   path('exhibitions', 'es', 'lava')    -> '/es/exhibiciones/lava'
 *   path('home', 'es')                   -> '/es'
 */
export function path(key: RouteKey, locale: Locale, slug?: string): string {
  const prefix = locale === DEFAULT_LOCALE ? '' : `/${locale}`;
  const segment = ROUTES[key][locale];
  const parts = [prefix, segment, slug].filter(
    (part): part is string => typeof part === 'string' && part.length > 0,
  );
  return parts.length > 0 ? `/${parts.join('/').replace(/^\/+/, '')}` : '/';
}

/** The same page in another locale — used by the language switch and hreflang. */
export function alternatePath(
  key: RouteKey,
  target: Locale,
  slug?: string,
): string {
  return path(key, target, slug);
}

/** Absolute URL for canonical / OG / JSON-LD. */
export function absoluteUrl(pathname: string, origin: string | URL): string {
  return new URL(pathname, origin).href;
}

/** Reads the active locale from a pathname, defaulting to DEFAULT_LOCALE. */
export function localeFromPathname(pathname: string): Locale {
  const first = pathname.split('/').filter(Boolean)[0];
  return first && isLocale(first) ? first : DEFAULT_LOCALE;
}

/** True when `pathname` is the page for `key` (used for the nav underline). */
export function isActiveRoute(
  pathname: string,
  key: RouteKey,
  locale: Locale,
): boolean {
  const target = path(key, locale);
  const current = pathname.replace(/\/+$/, '') || '/';
  return key === 'home' ? current === target : current.startsWith(target);
}
