/**
 * Behavioural constants. No magic numbers inside components.
 */

export const SLIDESHOW = {
  /** ms each slide stays on screen */
  intervalMs: 6000,
  /** ms of the cross-fade; must match the animate-duration-* class used */
  transitionMs: 1000,
  /** px of horizontal travel before a touch gesture counts as a swipe */
  swipeThresholdPx: 50,
  autoplay: true,
} as const;

export const LIGHTBOX = {
  /** ms of the open/close animation, mirrors `animate-dialog` */
  transitionMs: 300,
} as const;

export const CONTACT_FORM = {
  maxMessageLength: 180,
  maxNameLength: 80,
  maxEmailLength: 254,
  maxPhoneLength: 32,
  /**
   * Web3Forms honours a field named exactly `botcheck`: a filled one is dropped
   * upstream, so the honeypot works without any code of ours.
   */
  honeypotField: 'botcheck',
  /**
   * Web3Forms only accepts submissions from the browser on the free plan, so the
   * form posts here directly. The access key this carries is a public per-form
   * identifier, not a secret: it can only write to that form's inbox and grants
   * no access to the account. That is why it is the one `PUBLIC_` variable.
   */
  endpoint: 'https://api.web3forms.com/submit',
} as const;

export const GRID = {
  /** columns at base / md / lg for the catalogue grids */
  columnsClass: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  gapClass: 'gap-x-7 gap-y-9',
} as const;

export const IMAGE_WIDTHS = {
  card: [400, 600, 900],
  slide: [768, 1280, 1920, 2560],
  banner: [1024, 1600, 2400],
  lightbox: [800, 1200, 1800],
} as const;

/** Open Graph image dimensions. */
export const OG_IMAGE = { width: 1200, height: 630 } as const;
