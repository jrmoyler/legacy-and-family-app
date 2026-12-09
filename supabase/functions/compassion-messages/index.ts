const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';
const SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
const TABLE_URL = `${SUPABASE_URL}/rest/v1/compassion_messages`;
const SUBMIT_URL = `${SUPABASE_URL}/rest/v1/rpc/submit_compassion_message`;
// Pamella's moderation passcode. Set it with
//   supabase secrets set COMPASSION_ADMIN_PASSCODE='a long passphrase'
// Admin access stays switched off until a passcode of 12+ characters exists.
const ADMIN_PASSCODE = Deno.env.get('COMPASSION_ADMIN_PASSCODE') ?? '';
const ADMIN_READY = ADMIN_PASSCODE.length >= 12;

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info, x-admin-passcode',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Cache-Control': 'no-store',
  'Content-Type': 'application/json; charset=utf-8',
};

const response = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: corsHeaders });

const normalized = (value: unknown, max: number) =>
  (typeof value === 'string' ? value : '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);

const digest = async (value: string) => {
  const bytes = new TextEncoder().encode(value);
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(hash)]
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
};

const serviceHeaders = {
  apikey: SERVICE_ROLE_KEY,
  Authorization: `Bearer ${SERVICE_ROLE_KEY}`,
};

const isTimeout = (error: unknown) =>
  error instanceof DOMException && (error.name === 'TimeoutError' || error.name === 'AbortError');

const serviceFetch = (input: string, init: RequestInit = {}) =>
  fetch(input, { ...init, signal: AbortSignal.timeout(8000) });

/* --------------------------------------------------------------------------
   Admin (Pamella's moderation page at #/admin)
   -------------------------------------------------------------------------- */

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Compare SHA-256 digests so the check takes the same time for any guess. */
const passcodeMatches = async (candidate: string) => {
  const [a, b] = await Promise.all([digest(`admin:${candidate}`), digest(`admin:${ADMIN_PASSCODE}`)]);
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
};

/** Returns an error response, or null when the request carries the passcode. */
const requireAdmin = async (request: Request) => {
  if (!ADMIN_READY) return response({ error: 'Admin access has not been set up yet.' }, 503);
  const candidate = request.headers.get('x-admin-passcode') ?? '';
  if (candidate && await passcodeMatches(candidate)) return null;
  // Slow down guessing.
  await new Promise((resolve) => setTimeout(resolve, 1200));
  return response({ error: 'That passcode is not right.' }, 401);
};

/** Replies keep paragraph breaks but lose other control characters. */
const normalizedReply = (value: unknown) =>
  (typeof value === 'string' ? value : '')
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, 1000);

const ADMIN_FIELDS = 'id,display_name,community,message,approved,created_at,reviewed_at,reply,replied_at';

async function adminList() {
  const query = new URLSearchParams({
    select: ADMIN_FIELDS,
    order: 'approved.asc,created_at.desc',
    limit: '200',
  });
  const result = await serviceFetch(`${TABLE_URL}?${query}`, { headers: serviceHeaders });
  if (!result.ok) return response({ error: 'Messages could not be loaded.' }, 502);
  return response({ messages: await result.json() });
}

async function adminAction(body: Record<string, unknown>) {
  const id = typeof body.id === 'string' ? body.id : '';
  if (!UUID_PATTERN.test(id)) return response({ error: 'That message could not be found.' }, 400);
  const target = `${TABLE_URL}?id=eq.${id}&select=${ADMIN_FIELDS}`;
  const now = new Date().toISOString();

  let patch: Record<string, unknown>;
  switch (body.action) {
    case 'approve':
      patch = { approved: true, reviewed_at: now };
      break;
    case 'hide':
      patch = { approved: false, reviewed_at: now };
      break;
    case 'reply': {
      const reply = normalizedReply(body.reply);
      if (reply.length < 2) return response({ error: 'Please write a reply first.' }, 400);
      patch = { reply, replied_at: now };
      break;
    }
    case 'remove-reply':
      patch = { reply: null, replied_at: null };
      break;
    case 'delete': {
      const removed = await serviceFetch(target, {
        method: 'DELETE',
        headers: { ...serviceHeaders, Prefer: 'return=representation' },
      });
      if (!removed.ok) return response({ error: 'That message could not be deleted.' }, 502);
      const rows = await removed.json();
      if (!rows.length) return response({ error: 'That message could not be found.' }, 404);
      return response({ ok: true, deleted: id });
    }
    default:
      return response({ error: 'Unknown action.' }, 400);
  }

  const updated = await serviceFetch(target, {
    method: 'PATCH',
    headers: { ...serviceHeaders, 'Content-Type': 'application/json', Prefer: 'return=representation' },
    body: JSON.stringify(patch),
  });
  if (!updated.ok) return response({ error: 'That change could not be saved.' }, 502);
  const rows = await updated.json();
  if (!rows.length) return response({ error: 'That message could not be found.' }, 404);
  return response({ ok: true, message: rows[0] });
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders });
  }
  if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
    return response({ error: 'Message service is unavailable.' }, 503);
  }

  const isAdmin = new URL(request.url).searchParams.get('view') === 'admin';
  if (isAdmin) {
    const denied = await requireAdmin(request);
    if (denied) return denied;
    if (request.method !== 'GET' && request.method !== 'POST') {
      return response({ error: 'Method not allowed.' }, 405);
    }
    try {
      if (request.method === 'GET') return await adminList();
      let body: Record<string, unknown>;
      try {
        body = await request.json();
      } catch {
        return response({ error: 'That request was incomplete.' }, 400);
      }
      return await adminAction(body ?? {});
    } catch (error) {
      return isTimeout(error)
        ? response({ error: 'The message service took too long. Please try again.' }, 504)
        : response({ error: 'The message service is unavailable.' }, 502);
    }
  }

  if (request.method === 'GET') {
    const query = new URLSearchParams({
      select: 'id,display_name,community,message,created_at,reply,replied_at',
      approved: 'eq.true',
      order: 'created_at.desc',
      limit: '50',
    });
    let result: Response;
    try {
      result = await serviceFetch(`${TABLE_URL}?${query}`, { headers: serviceHeaders });
    } catch (error) {
      return isTimeout(error)
        ? response({ error: 'Messages took too long to load.' }, 504)
        : response({ error: 'Messages could not be loaded.' }, 502);
    }
    if (!result.ok) return response({ error: 'Messages could not be loaded.' }, 502);
    return response({ messages: await result.json() });
  }

  if (request.method !== 'POST') return response({ error: 'Method not allowed.' }, 405);

  const declaredLength = Number(request.headers.get('content-length') || 0);
  if (declaredLength > 4096) return response({ error: 'That submission is too large.' }, 413);

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return response({ error: 'Please complete the message form.' }, 400);
  }

  // Quietly accept bot-filled honeypots without writing anything.
  if (normalized(body.website, 200)) return response({ ok: true, status: 'pending' }, 202);

  const displayName = normalized(body.displayName, 60);
  const community = normalized(body.community, 80);
  const message = normalized(body.message, 500);
  const consent = body.consent === true;

  if (displayName.length < 2) return response({ error: 'Please enter your name.' }, 400);
  if (community && community.length < 2) {
    return response({ error: 'Please enter a valid city or community.' }, 400);
  }
  if (message.length < 15) return response({ error: 'Please write at least 15 characters.' }, 400);
  if (!consent) {
    return response({ error: 'Please confirm that your message may be reviewed and shared.' }, 400);
  }

  const contactPattern = /(https?:\/\/|www\.|\b[^\s@]+@[^\s@]+\.[^\s@]+\b|\+?\d[\d\s().-]{7,}\d)/i;
  if (contactPattern.test(`${displayName} ${community} ${message}`)) {
    return response({ error: 'Please leave out links, email addresses, and phone numbers.' }, 400);
  }

  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  const remote = forwarded || request.headers.get('x-real-ip') || 'unknown';
  const day = new Date().toISOString().slice(0, 10);
  const fingerprint = await digest(`${SERVICE_ROLE_KEY}:${remote}:${day}`);

  // The RPC holds a transaction-scoped advisory lock for this daily fingerprint,
  // so parallel requests cannot race between a count and an insert.
  let insertResult: Response;
  try {
    insertResult = await serviceFetch(SUBMIT_URL, {
      method: 'POST',
      headers: {
        ...serviceHeaders,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        p_display_name: displayName,
        p_community: community || null,
        p_message: message,
        p_request_fingerprint: fingerprint,
      }),
    });
  } catch (error) {
    return isTimeout(error)
      ? response({ error: 'Your message took too long to save. Please try again.' }, 504)
      : response({ error: 'Your message could not be saved. Please try again.' }, 502);
  }

  if (!insertResult.ok) {
    return response({ error: 'Your message could not be saved. Please try again.' }, 502);
  }
  const submissionStatus = await insertResult.json().catch(() => null);
  if (submissionStatus === 'rate_limited') {
    return response({ error: 'You have shared several messages today. Please return tomorrow.' }, 429);
  }
  if (submissionStatus !== 'pending') {
    return response({ error: 'Your message could not be saved. Please try again.' }, 502);
  }
  return response({ ok: true, status: 'pending' }, 202);
});
