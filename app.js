/**
 * The Compassion Hub — application entry point.
 *
 * Responsibilities: hash routing, rendering, and event delegation.
 * Screen markup lives in src/screens.js; state lives in src/state.js.
 */

import { $ } from './src/dom.js';
import { screens, compassionMessageList, adminPanel } from './src/screens.js';
import { sidebar, appbar, tabbar, overlays, hrefFor } from './src/components.js';
import {
  BRAND, CATEGORIES, COMPASSION_API_URL, bookById, lessonById, productById,
} from './src/data.js';
import {
  state, loadState, saveState, toggleSection, toggleLesson,
  addToCart, removeFromCart, unlockPurchasedProducts,
} from './src/state.js';

const view = $('#view');
const sidebarEl = $('#sidebar');
const appbarEl = $('#appbar');
const tabbarEl = $('#tabbar');
const overlayRoot = $('#overlays');

/* ==========================================================================
   Routing
   ========================================================================== */

/** Screens reachable directly by URL. */
const isScreen = (name) => Object.prototype.hasOwnProperty.call(screens, name);

/** Routes of the form `#/<head>/<id>`, each with its own lookup and fallback. */
const DETAIL_ROUTES = {
  book: { key: 'book', lookup: bookById, fallback: 'series' },
  lesson: { key: 'lesson', lookup: lessonById, fallback: 'read' },
  product: { key: 'product', lookup: productById, fallback: 'shop' },
};

function parseHash() {
  const raw = location.hash.replace(/^#\/?/, '');
  if (!raw) return { screen: 'welcome' };

  const [head, ...rest] = raw.split('/');
  const detail = DETAIL_ROUTES[head];
  if (detail) {
    const id = decodeURIComponent(rest.join('/') || '');
    return detail.lookup(id) ? { screen: head, [detail.key]: id } : { screen: detail.fallback };
  }
  return isScreen(head) ? { screen: head } : { screen: 'welcome' };
}

/** Navigate by screen id. The hashchange listener does the rendering. */
function go(screen) {
  const next = hrefFor(screen);
  if (location.hash === next) renderRoute();
  else location.hash = next;
}

/* ==========================================================================
   Rendering
   ========================================================================== */

function paint() {
  view.innerHTML = `<div class="screen active" id="screen-${state.screen}">${screens[state.screen]()}</div>`;
  sidebarEl.innerHTML = sidebar();
  appbarEl.innerHTML = appbar();
  tabbarEl.innerHTML = tabbar();
}

/** Full navigation: render, reset scroll, move focus to the new page. */
function renderRoute() {
  const route = parseHash();
  state.screen = route.screen;
  if (route.book) state.activeBook = route.book;
  if (route.lesson) state.activeLesson = route.lesson;
  if (route.product) state.activeProduct = route.product;

  paint();
  window.scrollTo(0, 0);
  view.focus({ preventScroll: true });
  document.title = titleFor(state.screen);

  if (state.screen === 'messages' && state.compassionMessagesStatus === 'idle') {
    loadCompassionMessages();
  }
  if (state.screen === 'checkout-success') verifyCheckoutSession();
  if (state.screen === 'admin') openAdmin();
}

/** In-place update after a state change: keep scroll position and focus. */
function refresh() {
  const scrollY = window.scrollY;
  const focusKey = document.activeElement?.getAttribute?.('data-focus-key');

  paint();

  window.scrollTo(0, scrollY);
  if (focusKey) {
    const restored = view.querySelector(`[data-focus-key="${CSS.escape(focusKey)}"]`);
    if (restored) restored.focus({ preventScroll: true });
  }
}

const TITLES = {
  welcome: `${BRAND.name} — ${BRAND.tagline}`,
  home: 'Your reading',
  series: 'The Series',
  read: 'Read',
  legacy: 'The Legacy Inventory',
  shop: 'Shop',
  cart: 'Your cart',
  checkout: 'Checkout',
  'checkout-success': 'Order confirmed',
  about: BRAND.author,
  disclaimer: 'Disclaimers',
  status: 'Production status',
  messages: 'Messages of Compassion',
  admin: 'Message admin',
};

let compassionLoadRequest = 0;
let checkoutVerifyRequest = 0;

function timeoutSignal(milliseconds) {
  const controller = new AbortController();
  window.setTimeout(() => controller.abort(), milliseconds);
  return controller.signal;
}

async function loadCompassionMessages() {
  const requestId = ++compassionLoadRequest;
  state.compassionMessagesStatus = 'loading';
  if (state.screen === 'messages') {
    const list = view.querySelector('[data-compassion-list]');
    if (list) list.innerHTML = compassionMessageList();
  }

  try {
    const response = await fetch(COMPASSION_API_URL, {
      headers: { Accept: 'application/json' },
      cache: 'no-store',
      signal: timeoutSignal(10000),
    });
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
  }
}

/* ==========================================================================
   Admin — Pamella's moderation page (#/admin)
   The passcode is kept in sessionStorage, so it is forgotten when the tab
   closes, and is only ever sent to the message Edge Function.
   ========================================================================== */
const ADMIN_KEY = 'compassion-admin-passcode';
const ADMIN_URL = `${COMPASSION_API_URL}?view=admin`;

const adminPasscode = () => {
  try { return sessionStorage.getItem(ADMIN_KEY) || ''; } catch { return ''; }
};
const rememberPasscode = (value) => {
  try {
    if (value) sessionStorage.setItem(ADMIN_KEY, value);
    else sessionStorage.removeItem(ADMIN_KEY);
  } catch { /* storage unavailable — admin works until the page reloads */ }
};
let memoryPasscode = '';

class AdminAuthError extends Error {}

async function adminRequest(method, body) {
  const passcode = adminPasscode() || memoryPasscode;
  const response = await fetch(ADMIN_URL, {
    method,
    headers: {
      Accept: 'application/json',
      'x-admin-passcode': passcode,
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    cache: 'no-store',
    signal: timeoutSignal(15000),
    body: body ? JSON.stringify(body) : undefined,
  });
  const payload = await response.json().catch(() => ({}));
  if (response.status === 401) throw new AdminAuthError(payload.error || 'That passcode is not right.');
  if (!response.ok) throw new Error(payload.error || 'The message service is unavailable.');
  return payload;
}

/** Repaint the admin panel without losing replies Pamella is still typing. */
function paintAdmin() {
  if (state.screen !== 'admin') return;
  const panel = view.querySelector('[data-admin-panel]');
  if (!panel) return;
  const drafts = new Map(
    [...panel.querySelectorAll('[data-admin-reply-form]')]
      .map((form) => [form.dataset.id, form.elements.reply.value]),
  );
  panel.innerHTML = adminPanel();
  panel.querySelectorAll('[data-admin-reply-form]').forEach((form) => {
    if (drafts.has(form.dataset.id)) form.elements.reply.value = drafts.get(form.dataset.id);
  });
}

function adminSignOut(message = '') {
  rememberPasscode('');
  memoryPasscode = '';
  state.adminUnlocked = false;
  state.adminMessages = [];
  state.adminStatus = 'idle';
  state.adminError = message;
  paintAdmin();
}

async function loadAdminMessages() {
  state.adminStatus = 'loading';
  state.adminError = '';
  paintAdmin();
  try {
    const payload = await adminRequest('GET');
    state.adminUnlocked = true;
    state.adminMessages = Array.isArray(payload.messages) ? payload.messages : [];
    state.adminStatus = 'ready';
  } catch (error) {
    if (error instanceof AdminAuthError) {
      adminSignOut(error.message);
      return;
    }
    state.adminStatus = 'error';
    state.adminError = error.name === 'AbortError'
      ? 'The message service took too long. Please try again.'
      : error.message;
  }
  paintAdmin();
}

function openAdmin() {
  if (adminPasscode() || memoryPasscode) {
    state.adminUnlocked = true;
    loadAdminMessages();
  }
}

const ADMIN_DONE = {
  approve: 'Approved — it is on the wall now.',
  hide: 'Taken off the public wall.',
  reply: 'Reply saved.',
  'remove-reply': 'Reply removed.',
  delete: 'Message deleted.',
};

async function adminAct(action, id, extra = {}) {
  if (state.adminBusy) return;
  if (action === 'delete' && !window.confirm('Delete this message for good? This cannot be undone.')) return;
  state.adminBusy = id;
  state.adminError = '';
  paintAdmin();
  let saved = false;
  try {
    const payload = await adminRequest('POST', { action, id, ...extra });
    if (action === 'delete') {
      state.adminMessages = state.adminMessages.filter((m) => m.id !== id);
    } else if (payload.message) {
      state.adminMessages = state.adminMessages.map((m) => (m.id === id ? payload.message : m));
    }
    // The public wall reloads next time it is opened.
    state.compassionMessagesStatus = 'idle';
    saved = true;
    toast(ADMIN_DONE[action]);
  } catch (error) {
    state.adminBusy = '';
    if (error instanceof AdminAuthError) {
      adminSignOut('Please sign in again.');
      return;
    }
    state.adminError = error.name === 'AbortError'
      ? 'The message service took too long. Please try again.'
      : error.message;
  }
  state.adminBusy = '';
  if (saved && (action === 'reply' || action === 'remove-reply')) {
    // Show the saved text, not the stale draft.
    const panel = view.querySelector('[data-admin-panel]');
    if (panel) panel.innerHTML = adminPanel();
  }
  paintAdmin();
}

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

function titleFor(screen) {
  if (screen === 'welcome') return TITLES.welcome;

  const detail = {
    book: () => bookById(state.activeBook)?.title,
    lesson: () => lessonById(state.activeLesson)?.title,
    product: () => productById(state.activeProduct)?.title,
  }[screen];

  const name = detail ? detail() : TITLES[screen];
  return `${name || BRAND.name} — ${BRAND.name}`;
}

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

/* ==========================================================================
   Event delegation
   ========================================================================== */
document.addEventListener('click', (event) => {
  const hit = (selector) => event.target.closest(selector);
  let el;

  /* --- fire-and-forget feedback --- */
  if ((el = hit('[data-toast]'))) {
    toast(el.dataset.toast);
    return;
  }

  if (hit('[data-load-messages]')) {
    loadCompassionMessages();
    return;
  }

  /* --- admin --- */
  if ((el = hit('[data-admin-action]'))) {
    adminAct(el.dataset.adminAction, el.dataset.id);
    return;
  }
  if ((el = hit('[data-admin-filter]'))) {
    state.adminFilter = el.dataset.adminFilter === 'approved' ? 'approved' : 'pending';
    paintAdmin();
    return;
  }
  if (hit('[data-admin-reload]')) {
    loadAdminMessages();
    return;
  }
  if (hit('[data-admin-signout]')) {
    adminSignOut();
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

  /* --- shop --- */
  if ((el = hit('[data-cat]'))) {
    if (!CATEGORIES.includes(el.dataset.cat)) return;
    state.category = el.dataset.cat;
    saveState();
    refresh();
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

  /* --- plain navigation from a button --- */
  if ((el = hit('[data-go]'))) {
    event.preventDefault();
    go(el.dataset.go);
  }
});

document.addEventListener('input', (event) => {
  const form = event.target.closest('[data-compassion-form]');
  if (form) updateCompassionForm(form);
});

document.addEventListener('change', (event) => {
  const form = event.target.closest('[data-compassion-form]');
  if (form) updateCompassionForm(form);
});

document.addEventListener('submit', (event) => {
  const login = event.target.closest('[data-admin-login]');
  if (login) {
    event.preventDefault();
    const passcode = String(new FormData(login).get('passcode') || '');
    if (!passcode) return;
    memoryPasscode = passcode;
    rememberPasscode(passcode);
    loadAdminMessages();
    return;
  }
  const replyForm = event.target.closest('[data-admin-reply-form]');
  if (replyForm) {
    event.preventDefault();
    const reply = replyForm.elements.reply.value.trim();
    if (reply.length < 2) {
      toast('Please write a reply first.');
      return;
    }
    adminAct('reply', replyForm.dataset.id, { reply });
  }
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
    const response = await fetch(COMPASSION_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      signal: timeoutSignal(12000),
      body: JSON.stringify({
        displayName: values.get('displayName'),
        community: values.get('community'),
        message: values.get('message'),
        consent: values.get('consent') === 'on',
        website: values.get('website'),
      }),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || 'Please try again in a moment.');

    form.reset();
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
   Boot
   ========================================================================== */
loadState();
overlayRoot.innerHTML = overlays();
window.addEventListener('hashchange', renderRoute);
renderRoute();
