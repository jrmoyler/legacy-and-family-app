/**
 * Replies on the message wall — release contract.
 *
 *   - only a signed-in admin, with the admin request header, can reply;
 *   - a reply patches exactly one row; an empty reply removes it;
 *   - the public wall returns replies, and keeps working (without them)
 *     before the reply migration has been applied;
 *   - a reply renders as escaped text under its note.
 */

import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

Object.assign(process.env, {
  GOOGLE_CLIENT_ID: 'client-123.apps.googleusercontent.com',
  GOOGLE_CLIENT_SECRET: 'shh',
  ADMIN_EMAILS: 'owner@example.com',
  ADMIN_SESSION_SECRET: 'x'.repeat(40),
  SUPABASE_SERVICE_ROLE_KEY: 'service-role',
  SUPABASE_URL: 'https://project.supabase.co',
});

const shared = require('../api/_admin.js');
const admin = require('../api/admin.js');
const messages = require('../api/messages.js');

const ID = '4b0e2f8a-1c2d-4e5f-8a9b-0c1d2e3f4a5b';
const cookie = `${shared.SESSION_COOKIE}=${encodeURIComponent(shared.seal({ email: 'owner@example.com', name: 'Owner', refreshToken: 'r' }, 3600))}`;
const json = (payload, status = 200) => new Response(JSON.stringify(payload), {
  status, headers: { 'Content-Type': 'application/json' },
});

function mockRes() {
  return {
    statusCode: 200, headers: {}, body: undefined,
    setHeader(name, value) { this.headers[name.toLowerCase()] = value; },
    status(code) { this.statusCode = code; return this; },
    json(payload) { this.body = payload; return this; },
    end() {},
  };
}

async function withFetch(fake, run) {
  const real = globalThis.fetch;
  globalThis.fetch = fake;
  try { return await run(); } finally { globalThis.fetch = real; }
}

const replyCall = async (body, headers = { cookie, 'x-admin-request': '1' }) => {
  const res = mockRes();
  await admin({ method: 'POST', query: { action: 'messages.reply' }, headers, body }, res);
  return res;
};

test('replying needs a session and the admin request header', async () => {
  assert.equal((await replyCall({ id: ID, reply: 'Hello' }, { cookie })).statusCode, 403);
  assert.equal((await replyCall({ id: ID, reply: 'Hello' }, { 'x-admin-request': '1' })).statusCode, 401);
  assert.equal((await replyCall({ id: '1 or 1=1', reply: 'Hello' })).statusCode, 400);
});

test('a reply patches exactly that row, and an empty reply removes it', async () => {
  const seen = [];
  await withFetch(async (url, init) => {
    seen.push({ url: String(url), body: JSON.parse(init.body), method: init.method });
    return json([{ id: ID, reply: 'x' }]);
  }, async () => {
    assert.equal((await replyCall({ id: ID, reply: '  You are not alone.\r\n\r\n\r\nWith love  ' })).statusCode, 200);
    assert.equal((await replyCall({ id: ID, reply: '' })).statusCode, 200);
  });
  assert.equal(seen[0].url, `https://project.supabase.co/rest/v1/compassion_messages?id=eq.${ID}`);
  assert.equal(seen[0].method, 'PATCH');
  assert.equal(seen[0].body.reply, 'You are not alone.\n\nWith love');
  assert.ok(seen[0].body.replied_at);
  assert.deepEqual(seen[1].body, { reply: null, replied_at: null });

  const tooLong = await replyCall({ id: ID, reply: 'x'.repeat(1001) });
  assert.equal(tooLong.statusCode, 400);
});

test('the public wall includes replies, and survives a database without them', async () => {
  const urls = [];
  await withFetch(async (url) => {
    urls.push(String(url));
    if (String(url).includes('reply')) return json({ message: 'column does not exist' }, 400);
    return json([{ id: '1', display_name: 'Grace', community: null, message: 'You are loved today.', created_at: '2026-10-01' }]);
  }, async () => {
    const res = mockRes();
    await messages({ method: 'GET', headers: {} }, res);
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.messages.length, 1);
  });
  assert.match(decodeURIComponent(urls[0]), /select=id,display_name,community,message,created_at,reply,replied_at/);
  assert.doesNotMatch(decodeURIComponent(urls[1]), /reply/);
});

test('the dashboard lists notes before the reply migration, with replies switched off', async () => {
  await withFetch(async (url) => (String(url).includes('reply')
    ? json({ message: 'column does not exist' }, 400)
    : json([{ id: ID, approved: false }])), async () => {
    const res = mockRes();
    await admin({ method: 'GET', query: { action: 'messages.list' }, headers: { cookie } }, res);
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.messages[0].replyUnavailable, true);
  });
});

test('a reply renders as escaped text under its note', async () => {
  const { state } = await import('../src/state.js');
  const { compassionMessageList } = await import('../src/screens.js');
  state.compassionMessagesStatus = 'ready';
  state.compassionMessages = [{
    id: '1', display_name: 'Grace', community: null, message: 'You are loved today.',
    created_at: '2026-10-01T00:00:00Z', reply: 'Thank you <script>x</script>', replied_at: '2026-10-02T00:00:00Z',
  }];
  const html = compassionMessageList();
  assert.match(html, /class="note-reply"/);
  assert.match(html, /Pamella Grear<\/strong> replied/);
  assert.match(html, /Thank you &lt;script&gt;x&lt;\/script&gt;/);
  assert.doesNotMatch(html, /<script>/);
});
