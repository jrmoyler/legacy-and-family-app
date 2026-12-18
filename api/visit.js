'use strict';

const { env, supabaseUrl } = require('./_admin');

/**
 * Counts a visit that arrived from an AI assistant's answer.
 *
 * The browser sends this once per tab, and only when the visit came from one
 * of the assistants below (app.js, countAssistantVisit). What is stored is the
 * assistant, the page it landed on, and the time — no address, no cookie, no
 * identifier, nothing that tells one visitor from another. The Disclaimers
 * page says so in plain words.
 *
 * Rows go to the `ai_referrals` table (supabase/migrations/…_ai_referrals.sql)
 * when SUPABASE_SERVICE_ROLE_KEY is set; until then each visit is written to
 * the function log, which the Vercel dashboard keeps for a while.
 */

const SOURCES = new Set(['chatgpt', 'perplexity', 'gemini', 'copilot', 'claude']);
const MAX_BODY = 1024;
const TIMEOUT = 5000;

function parsedBody(req) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) return req.body;
  const text = Buffer.isBuffer(req.body) ? req.body.toString('utf8') : req.body;
  if (typeof text === 'string') {
    try { return JSON.parse(text); } catch { return null; }
  }
  return null;
}

/** A site path only: no query string, no fragment, nothing that is not a path. */
function cleanPath(value) {
  const path = typeof value === 'string' ? value.split(/[?#]/)[0] : '';
  return /^\/[A-Za-z0-9/_.-]{0,120}$/.test(path) ? path : '/';
}

function validate(body) {
  const source = typeof body?.source === 'string' ? body.source.toLowerCase() : '';
  if (!SOURCES.has(source)) return null;
  return { source, path: cleanPath(body.path) };
}

module.exports = async function visit(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }
  if (Number(req.headers?.['content-length'] || 0) > MAX_BODY) return res.status(413).end();

  const row = validate(parsedBody(req));
  if (!row) return res.status(400).json({ error: 'Unknown source.' });

  const key = env('SUPABASE_SERVICE_ROLE_KEY');
  if (!key) {
    console.log('AI assistant visit', row.source, row.path);
    return res.status(204).end();
  }

  try {
    const result = await fetch(`${supabaseUrl()}/rest/v1/ai_referrals`, {
      method: 'POST',
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify(row),
      signal: AbortSignal.timeout(TIMEOUT),
    });
    if (!result.ok) console.error('AI assistant visit not stored', result.status, row.source, row.path);
  } catch (error) {
    console.error('AI assistant visit not stored', error?.name || 'error', row.source, row.path);
  }
  return res.status(204).end();
};

module.exports.validate = validate;
