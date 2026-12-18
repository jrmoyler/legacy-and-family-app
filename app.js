/**
 * The Compassion Hub — application entry point.
 *
 * Responsibilities: path routing, rendering, the head's metadata, and event
 * delegation.
 * Screen markup lives in src/screens.js; state lives in src/state.js.
 */

import { $, $$ } from './src/dom.js';
import { screens, compassionMessageList, mySharedMessages } from './src/screens.js';
import { sidebar, appbar, tabbar, overlays } from './src/components.js';
import { parsePath, legacyHashToPath, pathForScreen } from './src/routes.js';
import { pageMeta, jsonLdText } from './src/seo.js';
import { mountPlayer } from './src/player.js';
import { mountMargaret } from './src/margaret.js';
import { passItOn } from './src/cards.js';
import {
  BRAND, CATEGORIES, COMPASSION_API_URL, COMPASSION_FALLBACK_URL, WALL_STARTER_NOTES, LISTED_PRODUCTS, FORMAT_SHORT,
  SITE_URL, productById, networkById,
} from './src/data.js';
import {
  state, loadState, saveState, toggleSection, toggleLesson,
  addToCart, removeFromCart, markOnboardingSeen,
  toggleSaved, setFormat, unlockPurchasedProducts,
  saveMessageDraft, recordSharedMessage, forgetSharedMessage,
} from './src/state.js';

const view = $('#view');
const sidebarEl = $('#sidebar');
const appbarEl = $('#appbar');
const tabbarEl = $('#tabbar');
const overlayRoot = $('#overlays');

/* ==========================================================================
   Routing
   ========================================================================== */

/**
 * Every screen has a real address (src/routes.js), and every public one is
 * also a static HTML file written by tools/prerender.mjs. The first page is
 * served whole by the host; from then on the app moves between pages with the
 * History API, so a click does not reload anything.
 */
const currentRoute = () => parsePath(location.pathname);

/** Go to an address inside the app. The same address re-renders in place,
    which keeps its query string (a Stripe session_id, for one). */
function navigate(path, { replace = false } = {}) {
  const url = new URL(path, location.origin);
  if (url.pathname !== location.pathname || url.search !== location.search) {
    history[replace ? 'replaceState' : 'pushState'](null, '', `${url.pathname}${url.search}${url.hash}`);
  }
  renderRoute();
}

/** Navigate by screen id. */
function go(screen) {
  navigate(pathForScreen(screen));
}

/**
 * The in-app address an `<a>` points to, or null when the browser should
 * follow it itself: another site, a new tab, a download, an in-page anchor,
 * or a page outside the app such as /card or a file under /assets.
 */
function internalPath(link, event) {
  if (event.defaultPrevented || event.button !== 0) return null;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;
  if (link.hasAttribute('download') || (link.target && link.target !== '_self')) return null;
  const url = new URL(link.href, location.href);
  if (url.origin !== location.origin) return null;
  if (url.pathname === location.pathname && url.search === location.search && url.hash) return null;
  if (parsePath(url.pathname).notFound) return null;
  return `${url.pathname}${url.search}${url.hash}`;
}

/**
 * Links from before the move to real addresses (`/#/product/legacy`) are in
 * reels, bios, and bookmarks. The hash never reaches the server, so it is
 * forwarded here, keeping any query string — old Stripe receipts came back
 * as `/?checkout=success&session_id=…#/checkout-success`.
 */
function forwardLegacyHash() {
  const path = legacyHashToPath(location.hash);
  if (!path) return false;
  history.replaceState(null, '', `${path}${location.search}`);
  return true;
}

/* ==========================================================================
   Rendering
   ========================================================================== */

function paint({ entering = false } = {}) {
  const cls = entering ? 'screen active enter' : 'screen active';
  view.innerHTML = `<div class="${cls}" id="screen-${state.screen}">${screens[state.screen]()}</div>`;
  sidebarEl.innerHTML = sidebar();
  appbarEl.innerHTML = appbar();
  tabbarEl.innerHTML = tabbar();
}

/* --- scroll -------------------------------------------------------------
   The document scrolls smoothly for in-page jumps, which is right for an
   anchor and wrong for a route change: a new page should already be at the
   top when it appears, not glide there. Every programmatic reset is therefore
   explicitly instant. */

const currentKey = () => location.pathname;

/** Where each route was left, so Back returns to the card you clicked. */
const scrollMemory = new Map();
/** The route currently on screen — the one whose scroll position we own. */
let renderedKey = null;
/** Set by popstate, which fires for Back and Forward but not for a fresh
    navigation. Only history moves get their scroll position restored. */
let cameFromHistory = false;

if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.addEventListener('popstate', () => {
  /* Back from an in-page anchor stays on the same page: nothing to render. */
  if (currentKey() === renderedKey) return;
  cameFromHistory = true;
  renderRoute();
});
window.addEventListener('hashchange', () => {
  if (forwardLegacyHash()) renderRoute();
});

/** Full navigation: render, place the scroll, move focus to the new page. */
function renderRoute() {
  if (renderedKey !== null) scrollMemory.set(renderedKey, window.scrollY);

  const route = currentRoute();
  state.screen = route.screen;
  if (route.book) state.activeBook = route.book;
  if (route.lesson) state.activeLesson = route.lesson;
  if (route.product) state.activeProduct = route.product;

  /* The first paint replaces the pre-rendered copy of the same page, so it
     does not animate in. */
  const arriving = renderedKey !== null && renderedKey !== currentKey();
  paint({ entering: arriving });
  renderedKey = currentKey();

  const remembered = cameFromHistory ? scrollMemory.get(renderedKey) : 0;
  cameFromHistory = false;
  window.scrollTo({ top: remembered || 0, left: 0, behavior: 'instant' });

  view.focus({ preventScroll: true });
  updateHead(route);

  if (state.screen === 'messages') {
    /* A restored draft may already be complete enough to send. */
    const form = view.querySelector('[data-compassion-form]');
    if (form) updateCompassionForm(form);
    if (state.compassionMessagesStatus === 'idle') loadCompassionMessages();
  }
  if (state.screen === 'checkout-success') verifyCheckoutSession();
  syncAppbar();
}

/** In-place update after a state change: keep scroll position and focus. */
function refresh() {
  const scrollY = window.scrollY;
  const focusKey = document.activeElement?.getAttribute?.('data-focus-key');

  paint();

  window.scrollTo({ top: scrollY, left: 0, behavior: 'instant' });
  if (focusKey) {
    // Searched document-wide, not just the view: the sidebar re-renders too,
    // and its Tools disclosure is one of the controls that survives a refresh.
    const restored = document.querySelector(`[data-focus-key="${CSS.escape(focusKey)}"]`);
    if (restored) restored.focus({ preventScroll: true });
  }
}

/* --- the head ----------------------------------------------------------
   The same title, description, canonical address, preview tags, and
   structured data the pre-render writes into each page's HTML, kept current
   as the visitor moves around (src/seo.js builds both). */

function setMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.append(el);
  }
  el.setAttribute('content', content);
}

function updateHead(route) {
  const meta = pageMeta(route);
  const url = `${SITE_URL}${meta.path}`;
  document.title = meta.title;
  setMeta('name', 'description', meta.description);
  setMeta('name', 'robots', meta.noindex ? 'noindex, follow' : 'index, follow');
  setMeta('property', 'og:title', meta.title);
  setMeta('property', 'og:description', meta.description);
  setMeta('property', 'og:url', url);
  setMeta('property', 'og:type', meta.type === 'book' ? 'book' : meta.type === 'profile' ? 'profile' : meta.type === 'article' ? 'article' : 'website');
  setMeta('property', 'og:image', meta.image.url);
  setMeta('property', 'og:image:alt', meta.image.alt);
  setMeta('name', 'twitter:title', meta.title);
  setMeta('name', 'twitter:description', meta.description);
  setMeta('name', 'twitter:image', meta.image.url);
  const canonical = document.head.querySelector('link[rel="canonical"]');
  if (canonical) canonical.href = url;
  const ld = document.getElementById('structured-data');
  if (ld) ld.textContent = jsonLdText(meta.jsonLd);
}

let compassionLoadRequest = 0;
let checkoutVerifyRequest = 0;

function timeoutSignal(milliseconds) {
  const controller = new AbortController();
  window.setTimeout(() => controller.abort(), milliseconds);
  return controller.signal;
}

/**
 * The wall is served from this origin (api/messages.js). A deployment that has
 * not been given its Supabase key says so with `configured: false`, and only
 * then does the browser go to the Supabase Edge Function directly — any other
 * failure is a real answer and is shown as one.
 */
async function messageService(init, milliseconds) {
  const primary = await fetch(COMPASSION_API_URL, { ...init, signal: timeoutSignal(milliseconds) })
    .catch(() => null);
  if (primary && primary.status !== 503 && primary.status !== 404) return primary;
  const unconfigured = primary
    ? primary.status === 404 || (await primary.clone().json().catch(() => ({}))).configured === false
    : false;
  if (primary && !unconfigured) return primary;
  return fetch(COMPASSION_FALLBACK_URL, { ...init, signal: timeoutSignal(milliseconds) });
}

async function sharePassItOn(button) {
  if (button.dataset.busy) return;
  const kind = button.dataset.passItOn;
  let payload = {};
  if (kind === 'note') {
    const note = [...state.compassionMessages, ...WALL_STARTER_NOTES]
      .find((item) => String(item.id) === button.dataset.noteId);
    if (!note) return;
    payload = { message: note.message, name: note.display_name, community: note.community };
  }
  const label = button.textContent;
  button.dataset.busy = '1';
  button.textContent = 'Making your card…';
  try {
    const outcome = await passItOn(kind, payload);
    if (outcome === 'saved') toast(kind === 'forty' ? 'Card downloaded — print it or pass it on' : 'Card saved — send it to someone who needs it');
    if (outcome === 'shared') toast('Passed on. Thank you for your kindness.');
  } catch {
    toast('The card could not be made on this device.');
  } finally {
    delete button.dataset.busy;
    button.textContent = label;
  }
}

async function loadCompassionMessages() {
  const requestId = ++compassionLoadRequest;
  state.compassionMessagesStatus = 'loading';
  if (state.screen === 'messages') {
    const list = view.querySelector('[data-compassion-list]');
    if (list) list.innerHTML = compassionMessageList();
  }

  try {
    const response = await messageService({
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    }, 10000);
    if (!response.ok) throw new Error('message service unavailable');
    const payload = await response.json();
    if (requestId !== compassionLoadRequest) return;
    state.compassionMessages = Array.isArray(payload.messages) ? payload.messages : [];
    state.compassionMessagesStatus = 'ready';
  } catch {
    if (requestId !== compassionLoadRequest) return;
    state.compassionMessagesStatus = 'error';
  }

  if (state.screen === 'messages') {
    const list = view.querySelector('[data-compassion-list]');
    if (list) list.innerHTML = compassionMessageList();
    renderMySharedMessages();
  }
}

function renderMySharedMessages() {
  const mine = view.querySelector('[data-my-messages]');
  if (mine) mine.innerHTML = mySharedMessages();
}

const compassionFormValues = (form) => ({
  displayName: form.elements.displayName.value,
  community: form.elements.community.value,
  message: form.elements.message.value,
});

async function startStripeCheckout(button) {
  if (!state.cart.length || button.disabled) return;
  const originalText = button.textContent;
  button.disabled = true;
  button.textContent = 'Opening secure checkout…';

  try {
    const response = await fetch('/api/create-checkout-session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      cache: 'no-store',
      signal: timeoutSignal(15000),
      body: JSON.stringify({ items: state.cart }),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok || !payload.url) throw new Error(payload.error || 'Checkout could not be opened.');
    window.location.assign(payload.url);
  } catch (error) {
    button.disabled = false;
    button.textContent = originalText;
    toast(error.name === 'AbortError' ? 'Stripe took too long to respond. Please try again.' : error.message);
  }
}

async function verifyCheckoutSession() {
  const sessionId = new URLSearchParams(location.search).get('session_id') || '';
  if (state.checkoutStatus === 'loading' && state.checkoutSessionId === sessionId) return;
  if (state.checkoutStatus === 'ready' && state.checkoutSessionId === sessionId) return;

  const requestId = ++checkoutVerifyRequest;
  state.checkoutSessionId = sessionId;
  state.checkoutStatus = 'loading';
  state.checkoutError = '';
  refresh();

  if (!sessionId) {
    state.checkoutStatus = 'error';
    state.checkoutError = 'This confirmation link is missing its Stripe session ID.';
    refresh();
    return;
  }

  try {
    const response = await fetch(`/api/checkout-session?session_id=${encodeURIComponent(sessionId)}`, {
      headers: { Accept: 'application/json' },
      cache: 'no-store',
      signal: timeoutSignal(15000),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok || !payload.paid) throw new Error(payload.error || 'Payment could not be confirmed.');
    if (requestId !== checkoutVerifyRequest) return;
    state.checkoutProducts = unlockPurchasedProducts(payload.productIds);
    state.checkoutEmail = payload.customerEmail || '';
    state.checkoutStatus = 'ready';
  } catch (error) {
    if (requestId !== checkoutVerifyRequest) return;
    state.checkoutStatus = 'error';
    state.checkoutError = error.name === 'AbortError'
      ? 'Stripe took too long to confirm the order. Refresh this page to try again.'
      : error.message || 'Payment could not be confirmed.';
  }
  refresh();
}

function updateCompassionForm(form) {
  const textarea = form.elements.message;
  const count = form.querySelector('[data-message-count]');
  const submit = form.querySelector('[type="submit"]');
  if (count) count.textContent = String(textarea.value.length);
  if (submit) submit.disabled = !form.checkValidity();
}

function setCompassionFormStatus(form, type, message) {
  const status = form.querySelector('[data-message-status]');
  if (!status) return;
  status.hidden = false;
  status.className = `message-form-status ${type}`;
  const heading = document.createElement('strong');
  heading.textContent = type === 'success'
    ? 'Thank you.'
    : 'We could not share that yet.';
  const detail = document.createElement('span');
  detail.textContent = message;
  status.replaceChildren(heading, detail);
}

/* ==========================================================================
   App bar
   ========================================================================== */

/** The mobile bar is flat against the top of the page and lifts once content
    runs underneath it. */
function syncAppbar() {
  appbarEl.classList.toggle('scrolled', window.scrollY > 4);
}
window.addEventListener('scroll', syncAppbar, { passive: true });

/* ==========================================================================
   Toast
   ========================================================================== */
let toastTimer;

function toast(message) {
  const el = $('#toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

/** Speak something that only happened visually. Nothing is drawn. */
function announce(message) {
  $('#live').textContent = message;
}

/* ==========================================================================
   Contact card export
   ========================================================================== */

/**
 * Escape one vCard text value (RFC 2426 §2.4.2). A backslash, semicolon, or
 * comma left raw does not read as itself: the semicolon splits a structured
 * value into extra fields, and the comma splits a value into a list. An org
 * named "Mann, Bailey & Co." would arrive in the address book as two
 * organisations without this.
 */
const vcardText = (value) =>
  String(value).replace(/([\\;,])/g, '\\$1').replace(/\r?\n/g, '\\n');

/**
 * Split a display name into the family/given halves vCard wants. Everything
 * before the last word is the given name, which keeps "J. Douglas Bailey" and
 * "John-Ross Moyler" filing under Bailey and Moyler.
 */
function structuredName(name) {
  const parts = name.trim().split(/\s+/);
  const family = parts.length > 1 ? parts.pop() : '';
  return `${vcardText(family)};${vcardText(parts.join(' '))};;;`;
}

/**
 * Export one Network entry as a .vcf file, so a phone or a mail client can
 * file the person away rather than the reader retyping an address. Built and
 * revoked in the page — nothing is uploaded, and no request leaves the app.
 */
function exportContactCard(id) {
  const person = networkById(id);
  if (!person) return;

  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    // N is mandatory in vCard 3.0. Without it iOS Contacts and Outlook both
    // import the card with an empty name and sort it to the top of the list.
    `N:${structuredName(person.name)}`,
    `FN:${vcardText(person.name)}`,
    `TITLE:${vcardText(person.title)}`,
    person.org && `ORG:${vcardText(person.org)}`,
    person.email && `EMAIL;TYPE=INTERNET:${vcardText(person.email)}`,
    // URL is a uri value, not text, so it is carried exactly as written.
    person.website && `URL:${person.website}`,
    ...(person.socials || []).map((link) => `URL:${link.url}`),
    `NOTE:${vcardText(`${person.note} (via ${BRAND.appFull})`)}`,
    'END:VCARD',
  ].filter(Boolean);

  // vCard is a CRLF format, and Outlook in particular rejects bare newlines.
  const blob = new Blob([`${lines.join('\r\n')}\r\n`], { type: 'text/vcard' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${person.id}.vcf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Revoked on the next turn of the loop, not this one: Safari reads the blob
  // asynchronously after the click, and pulling the URL out from under it
  // cancels the download.
  setTimeout(() => URL.revokeObjectURL(url), 0);
  toast(`${person.name}’s contact card downloaded`);
}

/* ==========================================================================
   Sheets (bottom sheet on phones, modal dialog on desktop)
   ========================================================================== */
let openSheetEl = null;
let sheetOpener = null;

const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

function openSheet(name) {
  const sheet = document.getElementById(`sheet-${name}`);
  if (!sheet) return;

  sheetOpener = document.activeElement;
  openSheetEl = sheet;

  const backdrop = $('#backdrop');
  backdrop.hidden = false;
  sheet.hidden = false;

  // Force a reflow so the transition runs from the hidden position.
  void sheet.offsetHeight;
  backdrop.classList.add('open');
  sheet.classList.add('open');
  document.body.classList.add('no-scroll');

  // focus() is a no-op while the element is still visibility:hidden, so wait
  // for the browser to commit the class change before moving focus in.
  requestAnimationFrame(() => {
    requestAnimationFrame(() => sheet.querySelector(FOCUSABLE)?.focus());
  });
}

function closeSheet() {
  if (!openSheetEl) return;

  const sheet = openSheetEl;
  const backdrop = $('#backdrop');
  openSheetEl = null;

  sheet.classList.remove('open');
  backdrop.classList.remove('open');
  document.body.classList.remove('no-scroll');

  setTimeout(() => {
    if (!sheet.classList.contains('open')) sheet.hidden = true;
    if (!$('.sheet.open')) backdrop.hidden = true;
  }, 320);

  sheetOpener?.focus?.();
  sheetOpener = null;
}

/* ==========================================================================
   Keyboard
   ========================================================================== */

const ARROWS = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

/**
 * A radiogroup and a chip group are single-stop widgets: Tab moves past the
 * whole set, and the arrow keys move within it. Without this the format picker
 * and the shop filters are buttons that merely look like radios and tabs.
 */
function moveWithinGroup(event) {
  const step = ARROWS[event.key];
  if (!step) return false;

  const el = event.target.closest('.format-opt, .cat-chip');
  if (!el) return false;

  const group = el.closest('.format-opts, .cat-chips');
  const items = $$('.format-opt, .cat-chip', group);
  const next = items[(items.indexOf(el) + step + items.length) % items.length];

  event.preventDefault();
  next.focus();
  next.click();
  return true;
}

/** Keep Tab inside an open sheet, and let Escape dismiss it. */
document.addEventListener('keydown', (event) => {
  if (!openSheetEl) {
    moveWithinGroup(event);
    return;
  }

  if (event.key === 'Escape') {
    event.preventDefault();
    closeSheet();
    return;
  }
  if (event.key !== 'Tab') return;

  const focusable = $$(FOCUSABLE, openSheetEl);
  if (!focusable.length) return;

  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});

/* ==========================================================================
   Persistent widgets

   The Compassion Player and Margaret are chrome, not screens. They mount once
   into the overlay root — which paint() never touches — so music keeps playing
   and a conversation stays open while the visitor moves around the app. Only
   one panel is open at a time, so neither can bury the other on a phone.
   ========================================================================== */
function mountWidgets() {
  const dock = $('#widget-dock');
  if (!dock) return;

  /* Margaret is declared ahead of the player only because the two close
     each other and one of the references has to be resolved at call time. */
  let margaret;
  const player = mountPlayer(dock, () => margaret?.close());
  margaret = mountMargaret(dock, () => player?.close());
}

/* ==========================================================================
   Event delegation
   ========================================================================== */
document.addEventListener('click', (event) => {
  const hit = (selector) => event.target.closest(selector);
  let el;

  /* --- links inside the app move without a reload --- */
  const link = hit('a[href]');
  if (link) {
    const path = internalPath(link, event);
    if (path) {
      event.preventDefault();
      navigate(path);
    }
    return;
  }

  /* --- overlays --- */
  if ((el = hit('[data-close-sheet]'))) {
    const then = el.dataset.then;
    closeSheet();
    if (then) setTimeout(() => go(then), 200);
    return;
  }
  if ((el = hit('[data-open-sheet]'))) {
    openSheet(el.dataset.openSheet);
    return;
  }
  if (event.target.closest('#backdrop')) {
    closeSheet();
    return;
  }
  /* --- fire-and-forget feedback --- */
  if ((el = hit('[data-toast]'))) {
    toast(el.dataset.toast);
    return;
  }

  if (hit('[data-load-messages]')) {
    loadCompassionMessages();
    return;
  }
  if ((el = hit('[data-pass-it-on]'))) {
    sharePassItOn(el);
    return;
  }

  /* --- the Legacy Inventory --- */
  if ((el = hit('[data-section]'))) {
    toast(toggleSection(el.dataset.section) ? 'Marked as gathered' : 'Unmarked');
    refresh();
    return;
  }
  if (hit('[data-print]')) {
    window.print();
    return;
  }

  /* --- reading --- */
  if ((el = hit('[data-lesson]'))) {
    toast(toggleLesson(el.dataset.lesson) ? 'Marked as read' : 'Marked as unread');
    refresh();
    return;
  }

  /* --- checkout --- */
  if (hit('[data-checkout]')) {
    if (!state.cart.length) return;
    go('checkout');
    return;
  }
  if ((el = hit('[data-stripe-checkout]'))) {
    startStripeCheckout(el);
    return;
  }

  /* --- tools --- */
  if (hit('[data-tools-toggle]')) {
    state.toolsOpen = !state.toolsOpen;
    refresh();
    return;
  }
  if ((el = hit('[data-vcard]'))) {
    exportContactCard(el.dataset.vcard);
    return;
  }

  /* --- shop --- */
  if ((el = hit('[data-format]'))) {
    const product = productById(el.dataset.formatProduct);
    if (!product) return;
    toast(`${FORMAT_SHORT[setFormat(product.id, el.dataset.format)]} selected`);
    refresh();
    return;
  }
  if ((el = hit('[data-save]'))) {
    const product = productById(el.dataset.save);
    if (!product) return;
    toast(toggleSaved(product.id) ? 'Saved to My Library' : 'Removed from saved');
    refresh();
    return;
  }
  if ((el = hit('[data-cat]'))) {
    if (!CATEGORIES.includes(el.dataset.cat)) return;
    state.category = el.dataset.cat;
    saveState();
    refresh();
    const shown = LISTED_PRODUCTS.filter((p) => p.cats.includes(state.category)).length;
    announce(`${state.category}: ${shown} item${shown === 1 ? '' : 's'}`);
    return;
  }
  if ((el = hit('[data-remove]'))) {
    removeFromCart(el.dataset.remove);
    refresh();
    return;
  }
  if ((el = hit('[data-buy]'))) {
    const product = productById(el.dataset.buy);
    if (!product) return;
    addToCart(product.id);
    go('checkout');
    return;
  }

  if ((el = hit('[data-forget-message]'))) {
    forgetSharedMessage(Number(el.dataset.forgetMessage));
    renderMySharedMessages();
    return;
  }

  /* --- plain navigation from a button --- */
  if ((el = hit('[data-go]'))) {
    event.preventDefault();
    go(el.dataset.go);
  }
});

document.addEventListener('input', (event) => {
  const form = event.target.closest('[data-compassion-form]');
  if (!form) return;
  updateCompassionForm(form);
  saveMessageDraft(compassionFormValues(form));
});

document.addEventListener('change', (event) => {
  const form = event.target.closest('[data-compassion-form]');
  if (form) updateCompassionForm(form);
});

document.addEventListener('submit', async (event) => {
  const form = event.target.closest('[data-compassion-form]');
  if (!form) return;
  event.preventDefault();
  updateCompassionForm(form);
  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  const submit = form.querySelector('[type="submit"]');
  submit.disabled = true;
  submit.textContent = 'Sharing…';

  const values = new FormData(form);
  try {
    const response = await messageService({
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        displayName: values.get('displayName'),
        community: values.get('community'),
        message: values.get('message'),
        consent: values.get('consent') === 'on',
        website: values.get('website'),
      }),
    }, 12000);
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || 'Please try again in a moment.');

    recordSharedMessage(compassionFormValues(form));
    /* reset() would restore the draft the page was rendered with. */
    form.reset();
    for (const name of ['displayName', 'community', 'message']) form.elements[name].value = '';
    renderMySharedMessages();
    setCompassionFormStatus(
      form,
      'success',
      'Your message has been received and is now under review. We appreciate your kindness.',
    );
  } catch (error) {
    const message = error.name === 'AbortError'
      ? 'The message service took too long to respond. Please try again.'
      : error.message || 'Please try again in a moment.';
    setCompassionFormStatus(form, 'error', message);
  } finally {
    submit.textContent = 'Share compassion';
    updateCompassionForm(form);
  }
});

/* ==========================================================================
   Visits from AI assistants
   ========================================================================== */

/**
 * The one thing the Hub counts: whether a visit came from an AI assistant's
 * answer, which assistant, and which page it landed on. No cookie, no ID, no
 * address — one anonymous line per browser tab, so Pamella can see whether
 * ChatGPT or Perplexity is sending readers. Described on the Disclaimers page.
 */
const ASSISTANT_HOSTS = {
  'chatgpt.com': 'chatgpt',
  'chat.openai.com': 'chatgpt',
  'perplexity.ai': 'perplexity',
  'gemini.google.com': 'gemini',
  'copilot.microsoft.com': 'copilot',
  'claude.ai': 'claude',
};

function assistantSource() {
  const tag = new URLSearchParams(location.search).get('utm_source')?.toLowerCase() || '';
  const fromTag = Object.entries(ASSISTANT_HOSTS).find(([host, id]) => tag === id || tag === host || tag.endsWith(`.${host}`));
  if (fromTag) return fromTag[1];
  let host = '';
  try {
    host = new URL(document.referrer).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
  const match = Object.entries(ASSISTANT_HOSTS).find(([known]) => host === known || host.endsWith(`.${known}`));
  return match ? match[1] : '';
}

function countAssistantVisit() {
  const source = assistantSource();
  if (!source || !navigator.sendBeacon) return;
  try {
    if (sessionStorage.getItem('hub:assistant-visit')) return;
    sessionStorage.setItem('hub:assistant-visit', source);
  } catch {
    /* storage blocked: count it anyway, once per page load */
  }
  const body = new Blob([JSON.stringify({ source, path: location.pathname })], { type: 'application/json' });
  navigator.sendBeacon('/api/visit', body);
}

/* ==========================================================================
   Boot
   ========================================================================== */
loadState();
overlayRoot.innerHTML = overlays();
mountWidgets();
forwardLegacyHash();
renderRoute();
countAssistantVisit();

if (!state.onboardingSeen) {
  markOnboardingSeen();
  requestAnimationFrame(() => openSheet('onboarding'));
}
