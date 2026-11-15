import type { Locale } from './routes';

/**
 * Every piece of visible UI text lives here. Components must never contain a
 * literal string that a visitor can read — use `t(locale, 'key')` instead.
 * Keys are flat and dot-namespaced so they are easy to grep.
 */
export const UI = {
  en: {
    'nav.home': 'Home',
    'nav.exhibitions': 'Exhibitions',
    'nav.paintings': 'Paintings',
    'nav.biography': 'Biography',
    'nav.contact': 'Contact',
    'nav.open': 'Open menu',
    'nav.close': 'Close menu',
    'nav.label': 'Main navigation',
    'nav.skip': 'Skip to content',

    'lang.label': 'Language',
    'lang.switchTo': 'View this page in Spanish',

    'home.readMore': 'Read more',
    'home.slideshow': 'Featured exhibitions',
    'home.prev': 'Previous slide',
    'home.next': 'Next slide',
    'home.goTo': 'Go to slide {n}',
    'home.pause': 'Pause slideshow',
    'home.play': 'Play slideshow',

    'exhibitions.title': 'Exhibitions',
    'exhibitions.empty': 'No exhibitions published yet.',
    'exhibition.venue': 'Venue',
    'exhibition.date': 'Date',
    'exhibition.place': 'Place',
    'exhibition.works': 'Works in this exhibition',
    'exhibition.textBy': 'Text by',

    'paintings.title': 'Paintings',
    'paintings.empty': 'No albums published yet.',
    'album.works': 'Works in this album',
    'album.count': '{n} works',

    'biography.title': 'Biography',

    'contact.title': 'Contact',
    'contact.required': 'Fields marked with * are required',
    'contact.firstName': 'First name',
    'contact.lastName': 'Last name',
    'contact.email': 'Email address',
    'contact.phone': 'Phone number',
    'contact.message': 'Message',
    'contact.send': 'Send',
    'contact.sending': 'Sending…',
    'contact.success': 'Thank you. Your message has been sent.',
    'contact.error': 'Your message could not be sent. Please try again later.',
    'contact.invalidEmail': 'Please enter a valid email address.',
    'contact.social': 'Follow',
    'contact.counter': '{current} / {total}',
    'contact.subject': 'Portfolio enquiry from {name}',

    'lightbox.open': 'Open larger view of {title}',
    'lightbox.close': 'Close',
    'lightbox.prev': 'Previous image',
    'lightbox.next': 'Next image',
    'lightbox.counter': '{current} / {total}',
    'lightbox.label': 'Image viewer',

    'backToTop': 'Back to top',

    'home.description':
      'Selected exhibitions and paintings by {artist} — acrylic on canvas, where matter, gesture and chance build the image.',
    'exhibitions.description':
      'Every exhibition by {artist}, from the early solo shows to the current museum presentation, with venues, dates and works.',
    'paintings.description':
      'Albums of paintings by {artist}, each work listed with its dimensions and materials, viewable at full size.',
    'album.description':
      '{title} — an album of paintings by {artist}, with the dimensions and materials of every work.',
    'biography.description':
      'The life and practice of {artist}: training, three decades of exhibitions, and a process built on chance, gravity and the stain.',
    'contact.description':
      'Get in touch with {artist} about exhibitions, commissions and available work, or follow the studio on social media.',

    'seo.titlePattern': '{title} — {site}',
    'seo.homeTitlePattern': '{site} — {tagline}',

    'error.404.title': 'Page not found',
    'error.404.body': 'The page you are looking for does not exist.',
    'error.404.home': 'Back to home',
  },

  es: {
    'nav.home': 'Home',
    'nav.exhibitions': 'Exhibiciones',
    'nav.paintings': 'Pinturas',
    'nav.biography': 'Biografía',
    'nav.contact': 'Contacto',
    'nav.open': 'Abrir menú',
    'nav.close': 'Cerrar menú',
    'nav.label': 'Navegación principal',
    'nav.skip': 'Saltar al contenido',

    'lang.label': 'Idioma',
    'lang.switchTo': 'Ver esta página en inglés',

    'home.readMore': 'Leer más',
    'home.slideshow': 'Exhibiciones destacadas',
    'home.prev': 'Diapositiva anterior',
    'home.next': 'Diapositiva siguiente',
    'home.goTo': 'Ir a la diapositiva {n}',
    'home.pause': 'Pausar presentación',
    'home.play': 'Reproducir presentación',

    'exhibitions.title': 'Exhibiciones',
    'exhibitions.empty': 'Aún no hay exhibiciones publicadas.',
    'exhibition.venue': 'Museo',
    'exhibition.date': 'Fecha',
    'exhibition.place': 'Lugar',
    'exhibition.works': 'Obras de esta exhibición',
    'exhibition.textBy': 'Texto de',

    'paintings.title': 'Pinturas',
    'paintings.empty': 'Aún no hay álbumes publicados.',
    'album.works': 'Obras de este álbum',
    'album.count': '{n} obras',

    'biography.title': 'Biografía',

    'contact.title': 'Contacto',
    'contact.required': 'Los campos marcados con * son obligatorios',
    'contact.firstName': 'Nombre',
    'contact.lastName': 'Apellidos',
    'contact.email': 'Correo electrónico',
    'contact.phone': 'Número de teléfono',
    'contact.message': 'Mensaje',
    'contact.send': 'Enviar',
    'contact.sending': 'Enviando…',
    'contact.success': 'Gracias. Tu mensaje ha sido enviado.',
    'contact.error': 'No se pudo enviar tu mensaje. Inténtalo de nuevo más tarde.',
    'contact.invalidEmail': 'Introduce un correo electrónico válido.',
    'contact.social': 'Sígueme',
    'contact.counter': '{current} / {total}',
    'contact.subject': 'Consulta desde el portafolio de {name}',

    'lightbox.open': 'Ampliar la imagen de {title}',
    'lightbox.close': 'Cerrar',
    'lightbox.prev': 'Imagen anterior',
    'lightbox.next': 'Imagen siguiente',
    'lightbox.counter': '{current} / {total}',
    'lightbox.label': 'Visor de imágenes',

    'backToTop': 'Volver arriba',

    'home.description':
      'Exhibiciones y pinturas seleccionadas de {artist} — acrílico sobre lienzo, donde la materia, el gesto y el azar construyen la imagen.',
    'exhibitions.description':
      'Todas las exhibiciones de {artist}, desde las primeras muestras individuales hasta la presentación actual en museo, con lugares, fechas y obras.',
    'paintings.description':
      'Álbumes de pintura de {artist}, con las dimensiones y los materiales de cada obra y vista ampliada.',
    'album.description':
      '{title} — un álbum de pinturas de {artist}, con las dimensiones y los materiales de cada obra.',
    'biography.description':
      'La trayectoria y la práctica de {artist}: formación, tres décadas de exhibiciones y un proceso construido sobre el azar, la gravedad y la mancha.',
    'contact.description':
      'Escribe a {artist} sobre exhibiciones, encargos y obra disponible, o sigue el trabajo del estudio en redes sociales.',

    'seo.titlePattern': '{title} — {site}',
    'seo.homeTitlePattern': '{site} — {tagline}',

    'error.404.title': 'Página no encontrada',
    'error.404.body': 'La página que buscas no existe.',
    'error.404.home': 'Volver al inicio',
  },
} as const satisfies Record<Locale, Record<string, string>>;

export type UIKey = keyof (typeof UI)['en'];

/**
 * Translate a key, optionally interpolating `{placeholders}`.
 *   t('es', 'lightbox.counter', { current: 3, total: 18 }) -> '3 / 18'
 */
export function t(
  locale: Locale,
  key: UIKey,
  vars?: Record<string, string | number>,
): string {
  const template: string = UI[locale][key] ?? UI.en[key];
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in vars ? String(vars[name]) : match,
  );
}

/** Curried helper so a component can do `const tr = useT(locale)`. */
export function useT(locale: Locale) {
  return (key: UIKey, vars?: Record<string, string | number>) =>
    t(locale, key, vars);
}
