# Artist Portfolio — Astro + Tailwind + Cloudflare Pages

A bilingual (EN/ES), fully static artist portfolio template. Built to be handed to
different artists: the chrome is neutral, all content lives in typed content
collections, and nothing about the sample artist is baked into components.

- **Astro 7** (`output: 'static'`) · **Tailwind CSS v4** · **tailwind-animations**
- **pnpm** only — `package-lock.json` and `yarn.lock` are gitignored on purpose
- Deployed on **Cloudflare Pages** at zero cost

## Quick start

```bash
pnpm install
cp .env.example .env     # then fill in PUBLIC_SITE_URL
pnpm images              # downloads the placeholder artwork into public/images
pnpm dev
```

| Script | What it does |
| --- | --- |
| `pnpm dev` | Dev server |
| `pnpm build` | Static build into `dist/` |
| `pnpm preview` | Serve the built site |
| `pnpm check` | `astro check` — types and templates |
| `pnpm images` | Download/refresh placeholder images (idempotent; `--force` to redo) |
| `pnpm pages:dev` | Serve `dist/` through Wrangler, the only way to exercise `public/_headers` (and the CSP) locally |

## Routes

English is the default locale and has no prefix. Spanish is prefixed **and** uses
translated segments.

| English | Spanish |
| --- | --- |
| `/` | `/es` |
| `/exhibitions` · `/exhibitions/[slug]` | `/es/exhibiciones` · `/es/exhibiciones/[slug]` |
| `/paintings` · `/paintings/[slug]` | `/es/pinturas` · `/es/pinturas/[slug]` |
| `/biography` | `/es/biografia` |
| `/contact` | `/es/contacto` |

Routes are never written by hand. `src/i18n/routes.ts` is the single source of
truth; components call `path(routeKey, locale, slug)`.

## Editing content

Everything a visitor reads comes from one of three places:

| What | Where |
| --- | --- |
| Exhibitions, albums, paintings, biography | `src/content/**` (Markdown, validated by Zod) |
| Artist name, social links, copyright, studio credit | `src/content/site.json` |
| UI labels, buttons, form states, aria-labels | `src/i18n/ui.ts` |

An entry's `slug` is shared between `en/` and `es/`. That pairing is what makes
the language switch land on the same exhibition instead of the index, and what
drives the `hreflang` tags — **keep the slugs identical across locales.**

Design tokens (colour, type scale, spacing, header height) live in the `@theme`
block of `src/styles/global.css`. Behavioural numbers (slideshow timing, swipe
threshold, form limits) live in `src/config/site.ts`. Components contain no hex
colours, no magic numbers and no literal visitor-facing strings.

## Contact form

The form posts JSON straight from the browser to `https://api.web3forms.com/submit`.

That is not a shortcut: **Web3Forms rejects server-side submissions on the free
plan** — forwarding from a Worker or Pages Function gets
`403 "Use our API in client side ... (Pro plan is required)"`. The browser has to
be the sender.

So the access key lives in the page, and that is by design: a Web3Forms access key
is a **public per-form identifier**, not a credential. It can only write to that
one form's inbox, it cannot read submissions and it grants no access to the
account. That is why it is the only variable in this project carrying `PUBLIC_`.

```
browser → POST https://api.web3forms.com/submit
```

Setup: get a key at <https://web3forms.com> (you enter your email, the key arrives
by email), put it in `.env` as `PUBLIC_WEB3FORMS_KEY`, and restart `pnpm dev` —
Vite only reads `.env` at startup. With no key set, the Send button renders
disabled rather than posting to an endpoint that would reject it.

`PUBLIC_WEB3FORMS_KEY` must also be set in the Cloudflare Pages build environment,
because it is inlined at build time. A plain variable is fine; it is not a secret.

The endpoint is `CONTACT_FORM.endpoint` in `src/config/site.ts` and the browser is
allowed to reach it by `connect-src https://api.web3forms.com` in `public/_headers`
— change one and you must change the other.

Spam protection is the `botcheck` honeypot, which Web3Forms enforces upstream, plus
native HTML5 validation. No CAPTCHA.

### If you need the key off the page

Then Web3Forms is the wrong provider: use one whose API is meant for servers
(Resend, Postmark, Brevo) behind a Cloudflare Pages Function, keep the API key as
an encrypted Pages **secret**, and rate-limit the endpoint in
**Security → WAF → Rate limiting rules** (3 requests per minute per IP), since
`Origin` is not a secret and nothing in code caps submission speed.

Web3Forms applies its own per-key limits and spam filtering, which is what covers
this on the current setup.

## Deploying to Cloudflare Pages

| Setting | Value |
| --- | --- |
| Build command | `pnpm build` |
| Output directory | `dist` |
| Node version | `22` (set `NODE_VERSION`) |
| Env vars | `PUBLIC_SITE_URL`, `PUBLIC_WEB3FORMS_KEY` — both plain; neither is a secret |

`public/_headers` ships the cache policy and the security headers, including a
CSP with no `unsafe-inline`. Two build settings exist specifically to keep that
CSP strict — `build.inlineStylesheets: 'never'` and `vite.build.assetsInlineLimit: 0`
in `astro.config.mjs`. Changing either will start inlining `<style>`/`<script>`
and break the policy.

## Security notes

- `.env` and `.env.*` (except the example) are gitignored. No key, token or real
  personal datum belongs in this repo.
- Only variables that must reach the browser carry the `PUBLIC_` prefix. There is
  one, and it is public by design — see *Contact form* above.
- One third-party runtime resource: the form submission to Web3Forms, allowed by a
  single `connect-src` entry. Fonts are self-hosted, images are local, there is no
  analytics and no CDN, which is what keeps the CSP otherwise closed.
- Client scripts use `addEventListener` / `textContent` only — no inline handlers,
  no `innerHTML`, no `eval`.

## Author

Wilson Yépez (**PRYW**) — [@prywdev](https://github.com/prywdev) · https://pryw.dev
