/**
 * What each page says about itself to search engines and AI assistants: its
 * title, description, canonical address, preview image, and structured data.
 *
 * Used twice, from the same code: tools/prerender.mjs writes it into the static
 * HTML of every page, and app.js updates the head as the visitor moves around,
 * so a page reached by a click and the same page loaded fresh describe
 * themselves identically.
 */

import {
  BRAND, SITE_URL, BOOKS, PRODUCTS, LESSONS, INVENTORY, INVENTORY_ANSWER, INDIVIDUAL_EBOOK_PRICE,
  PAMELLA_SOCIAL_LINKS, SOCIAL_LINKS, ABOUT_AUTHOR, AUTHOR_PORTRAIT,
  bookById, lessonById, productById, titlesForProduct,
} from './data.js';
import {
  pathForScreen, pathForBook, pathForLesson, pathForProduct, canonicalPathForProduct, PRIVATE_SCREENS,
} from './routes.js';

const DEFAULT_IMAGE = { url: `${SITE_URL}/assets/og.jpg?v=20260818-pamella-grear-2`, width: 1600, height: 900, alt: 'Illustrated cover of The Compassion Legacy Journal by Pamella Grear' };

const abs = (path) => (/^https?:/.test(path) ? path : `${SITE_URL}${path}`);
const money = (n) => (Number.isInteger(n) ? `$${n}` : `$${n.toFixed(2)}`);
const plainPrice = (n) => (Number.isInteger(n) ? `${n}.00` : n.toFixed(2));

/** Descriptions are cut at a word, near the length a results page shows. */
export function clip(text, max = 158) {
  const flat = String(text).replace(/\s+/g, ' ').trim();
  if (flat.length <= max) return flat;
  const cut = flat.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:—–-]+$/, '')}…`;
}

/* --------------------------------------------------------------------------
   Who the site belongs to
   -------------------------------------------------------------------------- */

/**
 * Accounts listed as the same entity in structured data (`sameAs`). Only
 * accounts confirmed as Pamella's own belong here: an assistant reads this as
 * "these profiles are this organisation".
 *
 * The @acupofcompassion Instagram is deliberately left out until it is
 * confirmed who owns it — the business card was set up for
 * @acup_of_compassion, and the two must be settled into one before either is
 * declared here.
 */
const ORG_PROFILES = [
  SOCIAL_LINKS.find((link) => link.id === 'youtube')?.url,
  'https://whop.com/thecompassionhub/',
].filter(Boolean);
const PERSON_PROFILES = PAMELLA_SOCIAL_LINKS.map((link) => link.url);

const ORG_ID = `${SITE_URL}/#organization`;
const PERSON_ID = `${SITE_URL}/about#pamella-grear`;
const PUBLISHER_ID = `${SITE_URL}/#publisher`;

const organization = () => ({
  '@type': 'Organization',
  '@id': ORG_ID,
  name: BRAND.app,
  alternateName: BRAND.series,
  url: `${SITE_URL}/`,
  logo: `${SITE_URL}/assets/icon-512.png`,
  email: BRAND.email,
  description: 'Family legacy planning education and the A Cup of Compassion books by Pamella Grear.',
  founder: { '@id': PERSON_ID },
  sameAs: ORG_PROFILES,
});

const person = () => ({
  '@type': 'Person',
  '@id': PERSON_ID,
  name: BRAND.author,
  jobTitle: 'Author and legacy advocate',
  description: BRAND.authorTagline,
  url: `${SITE_URL}${pathForScreen('about')}`,
  ...(AUTHOR_PORTRAIT ? { image: abs(AUTHOR_PORTRAIT) } : {}),
  worksFor: { '@id': ORG_ID },
  sameAs: PERSON_PROFILES,
});

const publisher = () => ({
  '@type': 'Organization',
  '@id': PUBLISHER_ID,
  name: 'Pam Grear Publishing LLC',
  address: { '@type': 'PostalAddress', addressLocality: 'Columbus', addressRegion: 'OH', addressCountry: 'US' },
});

const breadcrumbs = (trail) => ({
  '@type': 'BreadcrumbList',
  itemListElement: trail.map(([name, path], i) => ({
    '@type': 'ListItem', position: i + 1, name, item: `${SITE_URL}${path}`,
  })),
});

const offer = (price, path) => ({
  '@type': 'Offer',
  price: plainPrice(price),
  priceCurrency: 'USD',
  availability: 'https://schema.org/InStock',
  url: `${SITE_URL}${path}`,
  seller: { '@id': ORG_ID },
});

const formatsOf = (product) => {
  const titles = titlesForProduct(product);
  const pdf = titles.some((t) => t.assets.pdf);
  const epub = titles.some((t) => t.assets.epub);
  return pdf && epub ? 'PDF and EPUB' : pdf ? 'PDF' : epub ? 'EPUB' : '';
};

/* --------------------------------------------------------------------------
   One page
   -------------------------------------------------------------------------- */

const SET_PRICES = () => {
  const first = productById('first-three');
  const six = productById('six-set');
  return `${money(INDIVIDUAL_EBOOK_PRICE)} each, the first three for ${money(first.price)}, or all six for ${money(six.price)}`;
};

function bookMeta(book) {
  const product = PRODUCTS.find((p) => p.book === book.id && p.buyable);
  const path = pathForBook(book.id);
  const position = BOOKS.indexOf(book) + 1;
  const price = product ? money(product.price) : '';
  return {
    title: `${book.title} by ${BRAND.author} — ${price} eBook, PDF & EPUB`,
    description: clip(`${book.blurb} ${book.seriesLabel} of A Cup of Compassion. ${book.pages} pages, PDF and EPUB, ${price}.`),
    path,
    type: 'book',
    image: book.assets?.cover ? { url: abs(book.assets.cover), width: 1600, height: 2560, alt: `Cover of ${book.title}` } : DEFAULT_IMAGE,
    graph: [
      {
        '@type': ['Book', 'Product'],
        '@id': `${SITE_URL}${path}#book`,
        name: book.title,
        description: book.blurb,
        url: `${SITE_URL}${path}`,
        author: { '@id': PERSON_ID },
        publisher: { '@id': PUBLISHER_ID },
        brand: { '@type': 'Brand', name: BRAND.series },
        bookFormat: 'https://schema.org/EBook',
        inLanguage: 'en',
        ...(book.pages ? { numberOfPages: book.pages } : {}),
        isPartOf: { '@type': 'BookSeries', name: BRAND.series, url: `${SITE_URL}${pathForScreen('series')}` },
        position,
        ...(book.assets?.cover ? { image: abs(book.assets.cover) } : {}),
        ...(product ? { offers: offer(product.price, path) } : {}),
      },
      publisher(),
      breadcrumbs([['Home', '/'], ['The Series', pathForScreen('series')], [book.title, path]]),
    ],
  };
}

function productMeta(product) {
  const path = canonicalPathForProduct(product.id);
  if (product.book) return { ...bookMeta(bookById(product.book)), path, ownPath: pathForProduct(product.id) };

  const formats = formatsOf(product);
  const price = product.free ? 'free' : money(product.price);
  const cover = titlesForProduct(product)[0]?.assets?.cover || product.assets?.cover;
  const sellable = product.buyable && !product.shelved;
  const label = product.free ? `Free ${product.kind.toLowerCase()}` : `${price} ${product.kind.toLowerCase()}`;
  return {
    title: `${product.title} — ${label}${formats ? `, ${formats}` : ''}`,
    description: clip(`${product.about} ${product.note}.${sellable ? ` ${product.free ? 'Free' : price}.` : ` ${product.status}.`}`),
    path,
    type: 'product',
    image: cover ? { url: abs(cover), width: 1600, height: 2560, alt: `Cover of ${product.title}` } : DEFAULT_IMAGE,
    graph: [
      ...(sellable ? [{
        '@type': 'Product',
        '@id': `${SITE_URL}${path}#product`,
        name: product.title,
        description: product.about,
        url: `${SITE_URL}${path}`,
        brand: { '@type': 'Brand', name: BRAND.series },
        category: product.kind,
        ...(cover ? { image: abs(cover) } : {}),
        offers: offer(product.price, path),
      }] : []),
      breadcrumbs([['Home', '/'], ['Shop', pathForScreen('shop')], [product.title, path]]),
    ],
  };
}

function lessonMeta(lesson) {
  const path = pathForLesson(lesson.id);
  return {
    title: `${lesson.title} — free reading from ${lesson.from}`,
    description: clip(lesson.body[0]),
    path,
    type: 'article',
    graph: [
      {
        '@type': 'Article',
        '@id': `${SITE_URL}${path}#article`,
        headline: lesson.title,
        description: clip(lesson.body[0], 300),
        url: `${SITE_URL}${path}`,
        author: { '@id': PERSON_ID },
        publisher: { '@id': ORG_ID },
        isAccessibleForFree: true,
        inLanguage: 'en',
      },
      breadcrumbs([['Home', '/'], ['Read', pathForScreen('read')], [lesson.title, path]]),
    ],
  };
}

const STATIC = {
  welcome: () => ({
    title: `${BRAND.app} — Family legacy planning and the A Cup of Compassion books by ${BRAND.author}`,
    description: `A free Legacy Inventory worksheet and six faith-based books by ${BRAND.author}, to help your family write down what you own, what you want, and who is in charge.`,
    graph: [{
      '@type': 'WebSite', '@id': `${SITE_URL}/#website`, url: `${SITE_URL}/`, name: BRAND.app, publisher: { '@id': ORG_ID }, inLanguage: 'en',
    }],
  }),
  home: () => ({
    title: `Your reading — ${BRAND.app}`,
    description: `Start here: the free Legacy Inventory, free readings from the series, and Pamella Grear’s books on compassion and family legacy.`,
  }),
  series: () => ({
    title: `The A Cup of Compassion series — six books by ${BRAND.author}`,
    description: clip(`Six short faith-based books on compassion and family legacy by ${BRAND.author}, in PDF and EPUB: ${SET_PRICES()}.`),
    graph: [{
      '@type': 'BookSeries', '@id': `${SITE_URL}/series#series`, name: BRAND.series, author: { '@id': PERSON_ID }, url: `${SITE_URL}/series`,
      hasPart: BOOKS.map((book) => ({ '@type': 'Book', name: book.title, url: `${SITE_URL}${pathForBook(book.id)}` })),
    }],
  }),
  read: () => ({
    title: `Free reading from A Cup of Compassion`,
    description: `${LESSONS.length} complete readings drawn from ${BRAND.author}’s books — compassion, self-care, boundaries, friendship, and why legacy is more than money. Free, no account.`,
  }),
  legacy: () => ({
    title: 'What to write down so your family isn’t left guessing — free Legacy Inventory worksheet',
    description: clip(INVENTORY_ANSWER),
    type: 'article',
    graph: [
      {
        '@type': 'HowTo',
        '@id': `${SITE_URL}/legacy-inventory#howto`,
        name: 'What to write down so your family isn’t left guessing',
        description: INVENTORY_ANSWER,
        author: { '@id': PERSON_ID },
        isAccessibleForFree: true,
        step: INVENTORY.map((section, i) => ({
          '@type': 'HowToStep', position: i + 1, name: section.title, text: section.prompts.join(' '),
        })),
      },
      breadcrumbs([['Home', '/'], ['The Legacy Inventory', '/legacy-inventory']]),
    ],
  }),
  shop: () => {
    const workbook = productById('workbook');
    const journal = productById('compassion-legacy-journal');
    return {
      title: `Shop — ${BRAND.author}’s books, sets, workbook, and journal`,
      description: clip(`The six A Cup of Compassion books at ${SET_PRICES()}. The Companion Workbook (${money(workbook.price)}) and The Compassion Legacy Journal (${money(journal.price)}). Instant PDF and EPUB downloads.`),
    };
  },
  messages: () => ({
    title: `Messages of Compassion — ${BRAND.app}`,
    description: 'A public wall of short notes of encouragement. Read the approved messages and leave your own; every note is reviewed before it appears.',
  }),
  tools: () => ({ title: `Tools — ${BRAND.app}`, description: 'My Library and the Network: your downloads, and the independent professionals Pamella Grear works alongside.' }),
  network: () => ({ title: `Network — the professionals ${BRAND.author} works alongside`, description: 'Independent professionals in insurance, identity protection, and legacy recording, with how to reach each of them directly.' }),
  about: () => ({
    title: `About ${BRAND.author} — author and legacy advocate`,
    description: clip(ABOUT_AUTHOR[0]),
    type: 'profile',
    graph: [{ '@type': 'ProfilePage', '@id': `${SITE_URL}/about#page`, url: `${SITE_URL}/about`, mainEntity: { '@id': PERSON_ID } }],
  }),
  disclaimer: () => ({ title: `Disclaimers — ${BRAND.app}`, description: 'Education, not legal advice: The Compassion Hub does not prepare legal documents. Plus our notes on wellness, privacy, the message wall, and scripture.' }),
  status: () => ({ title: `Production status — ${BRAND.app}`, description: 'Library verification for the A Cup of Compassion books and workbooks, and the publisher checks kept current.' }),
  library: () => ({ title: `My Library — ${BRAND.app}`, description: 'Your saved and purchased titles.' }),
  cart: () => ({ title: `Your cart — ${BRAND.app}`, description: 'Your cart.' }),
  checkout: () => ({ title: `Checkout — ${BRAND.app}`, description: 'Secure checkout with Stripe.' }),
  'checkout-success': () => ({ title: `Order confirmed — ${BRAND.app}`, description: 'Your order.' }),
};

/**
 * Everything the head needs for one route.
 * `{ title, description, path, noindex, type, image, jsonLd }`
 */
export function pageMeta(route) {
  let meta;
  if (route.screen === 'book' && bookById(route.book)) meta = bookMeta(bookById(route.book));
  else if (route.screen === 'lesson' && lessonById(route.lesson)) meta = lessonMeta(lessonById(route.lesson));
  else if (route.screen === 'product' && productById(route.product)) meta = productMeta(productById(route.product));
  else meta = { path: pathForScreen(route.screen), ...(STATIC[route.screen] || STATIC.welcome)() };

  const title = route.screen === 'welcome' || meta.title.endsWith(BRAND.app) ? meta.title : `${meta.title} | ${BRAND.app}`;
  const graph = [organization(), person(), ...(meta.graph || [])];
  return {
    title,
    description: clip(meta.description),
    path: meta.path,
    noindex: PRIVATE_SCREENS.has(route.screen) || Boolean(route.notFound),
    type: meta.type || 'website',
    image: meta.image || DEFAULT_IMAGE,
    jsonLd: { '@context': 'https://schema.org', '@graph': graph },
  };
}

/** JSON for a <script type="application/ld+json">, safe to inline in HTML. */
export const jsonLdText = (data) => JSON.stringify(data)
  .replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026')
  .replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
