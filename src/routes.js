/**
 * Every public address in the app, in one place.
 *
 * The Hub used to route on the hash (`/#/product/legacy`). Nothing after a `#`
 * ever reaches a server, so search engines and AI crawlers saw one page for the
 * whole store. Each screen now has a real path, and tools/prerender.mjs writes
 * a static HTML file for each one, so the words and prices are in the page
 * before any script runs.
 *
 * This module is pure: it is imported by the browser router (app.js), by the
 * templates (through components.js), and by the pre-render build in Node.
 */

import {
  BOOKS, LESSONS, PRODUCTS, bookById, lessonById, listedProductById,
} from './data.js';

/** Screens with a fixed path. */
const SCREEN_PATHS = {
  welcome: '/',
  home: '/home',
  series: '/series',
  read: '/read',
  legacy: '/legacy-inventory',
  shop: '/shop',
  cart: '/cart',
  checkout: '/checkout',
  'checkout-success': '/checkout-success',
  tools: '/tools',
  library: '/library',
  network: '/network',
  about: '/about',
  disclaimer: '/disclaimer',
  status: '/status',
  messages: '/messages',
};

/**
 * Products with a short address of their own. Everything else lives under
 * /shop/<product-id>. The Legacy Inventory worksheet is the free download on
 * /legacy-inventory, so it points there rather than at a second page.
 */
const PRODUCT_PATHS = {
  'compassion-legacy-journal': '/journal',
  workbook: '/workbook',
  'inventory-worksheet': '/legacy-inventory',
};

export const pathForScreen = (screen) => SCREEN_PATHS[screen] || '/';

export const pathForBook = (id) => {
  const book = bookById(id);
  return book ? `/books/${book.slug}` : SCREEN_PATHS.series;
};

export const pathForLesson = (id) => (lessonById(id) ? `/read/${encodeURIComponent(id)}` : SCREEN_PATHS.read);

export const pathForProduct = (id) => {
  if (!listedProductById(id)) return SCREEN_PATHS.shop;
  return PRODUCT_PATHS[id] || `/shop/${encodeURIComponent(id)}`;
};

/**
 * The address a product page should be indexed under. A single book has two
 * screens — the book page and its buy page — and only the book page is the
 * one to rank, because it carries the description, the contents, and the
 * price together.
 */
export function canonicalPathForProduct(id) {
  const product = listedProductById(id);
  if (!product) return SCREEN_PATHS.shop;
  if (product.book) return pathForBook(product.book);
  return pathForProduct(id);
}

const trimPath = (pathname) => {
  let path = String(pathname || '/').split(/[?#]/)[0];
  try {
    path = decodeURIComponent(path);
  } catch {
    /* a malformed escape is just an unknown path */
  }
  path = path.replace(/\/index\.html$/, '/').replace(/\.html$/, '');
  if (path.length > 1) path = path.replace(/\/+$/, '');
  return path || '/';
};

const SCREEN_BY_PATH = Object.fromEntries(Object.entries(SCREEN_PATHS).map(([screen, path]) => [path, screen]));
const PRODUCT_BY_PATH = Object.fromEntries(
  Object.entries(PRODUCT_PATHS).filter(([id]) => id !== 'inventory-worksheet').map(([id, path]) => [path, id]),
);

/**
 * Turn a pathname into a route: `{ screen }` plus the id a detail screen
 * needs. An address that names nothing falls back to that section's index,
 * and an address that matches nothing at all is marked `notFound`.
 */
export function parsePath(pathname) {
  const path = trimPath(pathname);

  if (SCREEN_BY_PATH[path]) return { screen: SCREEN_BY_PATH[path] };
  if (PRODUCT_BY_PATH[path]) return { screen: 'product', product: PRODUCT_BY_PATH[path] };

  const [, head, id, extra] = path.split('/');
  if (id && !extra) {
    if (head === 'books') {
      const book = BOOKS.find((b) => b.slug === id);
      return book ? { screen: 'book', book: book.id } : { screen: 'series' };
    }
    if (head === 'read') {
      return lessonById(id) ? { screen: 'lesson', lesson: id } : { screen: 'read' };
    }
    if (head === 'shop') {
      const product = listedProductById(id);
      if (!product) return { screen: 'shop' };
      if (PRODUCT_PATHS[id] === SCREEN_PATHS.legacy) return { screen: 'legacy' };
      return { screen: 'product', product: id };
    }
  }
  return { screen: 'welcome', notFound: true };
}

/**
 * Old `#/...` links — in reels, bios, and bookmarks — keep working. The hash
 * never reaches the server, so the browser forwards it here: `/#/product/legacy`
 * becomes `/books/compassion-and-legacy`. Returns null for anything that is not
 * an old app route, including ordinary in-page anchors like `#downloads`.
 */
export function legacyHashToPath(hash) {
  const raw = String(hash || '');
  if (!raw.startsWith('#/')) return null;
  const [head = '', ...rest] = raw.slice(2).split('/');
  let id = rest.join('/');
  try {
    id = decodeURIComponent(id);
  } catch {
    id = '';
  }

  if (!head) return '/';
  if (head === 'book') return pathForBook(id);
  if (head === 'lesson') return pathForLesson(id);
  if (head === 'product') {
    const product = listedProductById(id);
    if (!product) return SCREEN_PATHS.shop;
    /* An old book link meant the book; send it to the page that ranks. */
    return product.book ? pathForBook(product.book) : pathForProduct(id);
  }
  return SCREEN_PATHS[head] || '/';
}

/* --------------------------------------------------------------------------
   The public pages: what the pre-render build writes and the sitemap lists
   -------------------------------------------------------------------------- */

/** Screens that are about one visitor's own cart, payment, or library. */
export const PRIVATE_SCREENS = new Set(['cart', 'checkout', 'checkout-success', 'library']);

/**
 * Every page the pre-render writes, as `{ path, route }`. Private screens are
 * written too — a refresh on /cart must still load the app — but they are
 * marked noindex and kept out of the sitemap.
 */
export function allPages() {
  const pages = Object.entries(SCREEN_PATHS).map(([screen, path]) => ({ path, route: { screen } }));
  BOOKS.forEach((book) => pages.push({ path: pathForBook(book.id), route: { screen: 'book', book: book.id } }));
  LESSONS.forEach((lesson) => pages.push({ path: pathForLesson(lesson.id), route: { screen: 'lesson', lesson: lesson.id } }));
  PRODUCTS.filter((p) => !p.shelved && pathForProduct(p.id) !== SCREEN_PATHS.legacy)
    .forEach((product) => pages.push({ path: pathForProduct(product.id), route: { screen: 'product', product: product.id } }));
  return pages;
}
