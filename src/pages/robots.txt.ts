import type { APIRoute } from 'astro';

/**
 * Generated so the sitemap URL is absolute and follows PUBLIC_SITE_URL,
 * instead of hardcoding a domain in a static file.
 */
export const GET: APIRoute = ({ site }) => {
  const sitemap = new URL('sitemap-index.xml', site).href;
  const body = `User-agent: *\nAllow: /\n\nSitemap: ${sitemap}\n`;
  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
