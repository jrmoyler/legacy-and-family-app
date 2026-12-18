/**
 * Real addresses, old-link forwarding, the pre-rendered pages, and the files
 * crawlers read first (robots.txt and sitemap.xml).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

import {
  parsePath, legacyHashToPath, pathForBook, pathForProduct, pathForScreen, allPages, canonicalPathForProduct,
} from '../src/routes.js';
import { pageMeta, jsonLdText } from '../src/seo.js';
import { BOOKS, LISTED_PRODUCTS, PRODUCTS } from '../src/data.js';
import { build, fileForPath } from './prerender.mjs';

const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
const require = createRequire(import.meta.url);

test('the audit’s addresses resolve to the right screens', () => {
  assert.deepEqual(parsePath('/books/compassion-and-legacy'), { screen: 'book', book: 'legacy' });
  assert.deepEqual(parsePath('/journal'), { screen: 'product', product: 'compassion-legacy-journal' });
  assert.deepEqual(parsePath('/workbook'), { screen: 'product', product: 'workbook' });
  assert.deepEqual(parsePath('/legacy-inventory'), { screen: 'legacy' });
  assert.deepEqual(parsePath('/shop'), { screen: 'shop' });
  assert.deepEqual(parsePath('/about'), { screen: 'about' });
  assert.deepEqual(parsePath('/'), { screen: 'welcome' });
  assert.deepEqual(parsePath('/journal.html'), parsePath('/journal'));
  assert.deepEqual(parsePath('/shop/'), parsePath('/shop'));
});

test('unknown and shelved addresses fall back without inventing pages', () => {
  assert.deepEqual(parsePath('/books/not-a-book'), { screen: 'series' });
  assert.deepEqual(parsePath('/shop/devotional'), { screen: 'shop' });
  assert.equal(parsePath('/card').notFound, true);
  assert.equal(parsePath('/assets/og.jpg').notFound, true);
  assert.equal(pathForProduct('devotional'), '/shop');
});

test('every path the app links to parses back to the same page', () => {
  for (const { path, route } of allPages()) assert.deepEqual(parsePath(path), route, path);
  for (const book of BOOKS) assert.equal(parsePath(pathForBook(book.id)).book, book.id);
});

test('old #/ links are forwarded to their real addresses', () => {
  assert.equal(legacyHashToPath('#/product/legacy'), '/books/compassion-and-legacy');
  assert.equal(legacyHashToPath('#/product/compassion-legacy-journal'), '/journal');
  assert.equal(legacyHashToPath('#/product/first-three'), '/shop/first-three');
  assert.equal(legacyHashToPath('#/product/devotional'), '/shop');
  assert.equal(legacyHashToPath('#/book/benefit'), '/books/the-benefit-of-having-compassion');
  assert.equal(legacyHashToPath('#/legacy'), '/legacy-inventory');
  assert.equal(legacyHashToPath('#/checkout-success'), '/checkout-success');
  assert.equal(legacyHashToPath('#/'), '/');
  assert.equal(legacyHashToPath('#downloads'), null, 'in-page anchors are left alone');
  assert.equal(legacyHashToPath(''), null);
});

test('a book’s buy page points search engines at the book page', () => {
  const product = PRODUCTS.find((p) => p.book === 'legacy');
  assert.equal(canonicalPathForProduct(product.id), '/books/compassion-and-legacy');
  assert.equal(pageMeta({ screen: 'product', product: product.id }).path, '/books/compassion-and-legacy');
});

test('each page has its own title, description, and canonical address', () => {
  const seen = new Map();
  for (const { path, route } of allPages()) {
    const meta = pageMeta(route);
    assert.ok(meta.title.length > 10, path);
    assert.ok(meta.description.length >= 10 && meta.description.length <= 160, `${path}: ${meta.description.length}`);
    if (meta.noindex || meta.path !== path) continue;
    assert.ok(!seen.has(meta.title), `${path} repeats the title of ${seen.get(meta.title)}`);
    seen.set(meta.title, path);
  }
  assert.equal(pageMeta({ screen: 'cart' }).noindex, true);
  assert.equal(pageMeta({ screen: 'legacy' }).noindex, false);
});

test('structured data names the books, the author, and the organisation', () => {
  const graph = pageMeta({ screen: 'book', book: 'legacy' }).jsonLd['@graph'];
  const book = graph.find((node) => [].concat(node['@type']).includes('Book'));
  assert.equal(book.offers.price, '7.99');
  assert.equal(book.offers.priceCurrency, 'USD');
  const person = graph.find((node) => node['@type'] === 'Person');
  assert.equal(person.name, 'Pamella Grear');
  assert.ok(person.sameAs.includes('https://www.instagram.com/pamfoster5899'));
  const org = graph.find((node) => node['@type'] === 'Organization' && node.name === 'The Compassion Hub');
  assert.ok(org.sameAs.some((url) => url.includes('youtube.com/@acupofcompassion7490')));
  assert.ok(!org.sameAs.some((url) => url.includes('instagram.com/acupofcompassion')), 'unconfirmed handle declared');
  assert.ok(!jsonLdText({ x: '</script>' }).includes('</script>'));
});

test('the pre-rendered journal page carries its price and format in the HTML', () => {
  const html = read('journal.html');
  assert.match(html, /\$25/);
  assert.match(html, /<link rel="canonical" href="https:\/\/thecompassionhub\.org\/journal">/);
  assert.match(html, /"@type":"Product"/);
  assert.doesNotMatch(html, /needs JavaScript to run/);
});

test('the Legacy Inventory page answers first and tells the story', () => {
  const html = read('legacy-inventory.html');
  assert.match(html, /<h1[^>]*>What to write down so your family isn’t left guessing<\/h1>/);
  assert.match(html, /no will, no trust, and no instructions/);
  assert.match(html, /licensed attorney/);
  assert.match(html, /Legacy-Inventory-Workbook[^"]*\.pdf/);
  assert.match(html, /href="\/journal"/);
});

test('the committed pages match what the templates render now', () => {
  const previous = JSON.parse(read('tools/sitemap-lastmod.json'));
  const { files } = build({ previous });
  for (const [file, text] of files) assert.equal(read(file), text, `${file} is stale — run node tools/prerender.mjs`);
  for (const product of LISTED_PRODUCTS.filter((p) => !p.free)) {
    assert.ok(files.has(fileForPath(pathForProduct(product.id))), product.id);
  }
});

test('robots.txt lets every crawler in and names the sitemap', () => {
  const robots = read('robots.txt');
  assert.match(robots, /^User-agent: \*$/m);
  assert.match(robots, /^Allow: \/$/m);
  assert.match(robots, /^Sitemap: https:\/\/thecompassionhub\.org\/sitemap\.xml$/m);
});

test('the sitemap lists public pages with dates, and no private or duplicate ones', () => {
  const sitemap = read('sitemap.xml');
  for (const path of ['/', '/legacy-inventory', '/journal', '/workbook', '/shop', '/about', '/books/compassion-and-legacy']) {
    assert.ok(sitemap.includes(`<loc>https://thecompassionhub.org${path}</loc>`), path);
  }
  for (const path of ['/cart', '/checkout', '/library', '/shop/legacy']) {
    assert.ok(!sitemap.includes(`<loc>https://thecompassionhub.org${path}</loc>`), path);
  }
  assert.ok(!/<lastmod>(?!\d{4}-\d{2}-\d{2}<)/.test(sitemap));
  assert.equal(pathForScreen('legacy'), '/legacy-inventory');
});

test('checkout returns to real addresses and asks how buyers heard about the Hub', async () => {
  const source = read('api/create-checkout-session.js');
  assert.match(source, /success_url: `\$\{siteUrl\}\/checkout-success\?session_id=\{CHECKOUT_SESSION_ID\}`/);
  assert.match(source, /cancel_url: `\$\{siteUrl\}\/checkout`/);
  assert.match(source, /How did you hear about us\?/);
  assert.match(source, /value: 'chatgpt'/);
  for (const [, value] of source.matchAll(/value: '([^']+)'/g)) assert.match(value, /^[a-z0-9]+$/);
});

test('the AI-assistant visit counter accepts only known assistants and bare paths', () => {
  const { validate } = require('../api/visit.js');
  assert.deepEqual(validate({ source: 'chatgpt', path: '/journal?utm=1' }), { source: 'chatgpt', path: '/journal' });
  assert.equal(validate({ source: 'someone' }), null);
  assert.deepEqual(validate({ source: 'Perplexity', path: 'javascript:alert(1)' }), { source: 'perplexity', path: '/' });
});
