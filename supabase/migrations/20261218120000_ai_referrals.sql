-- Visits that arrived from an AI assistant's answer (ChatGPT, Perplexity,
-- Gemini, Copilot, Claude), written by api/visit.js with the service role.
-- One row per browser tab: the assistant, the page, and the time. Nothing
-- that identifies a visitor is stored.

create table if not exists public.ai_referrals (
  id bigint generated always as identity primary key,
  source text not null check (source in ('chatgpt', 'perplexity', 'gemini', 'copilot', 'claude')),
  path text not null check (char_length(path) between 1 and 121),
  created_at timestamptz not null default now()
);

create index if not exists ai_referrals_created_at_idx on public.ai_referrals (created_at desc);

-- Service role only: no policy grants the anon or authenticated roles anything.
alter table public.ai_referrals enable row level security;

comment on table public.ai_referrals is
  'Anonymous count of visits referred by AI assistants. See api/visit.js.';
