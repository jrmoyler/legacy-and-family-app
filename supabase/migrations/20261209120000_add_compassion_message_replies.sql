-- Pamella can answer a note on the public wall from the admin dashboard
-- (/admin → Message wall). One reply per note; she can edit or remove it.
-- A reply is public only while its note is approved, because the public
-- feed (api/messages.js and the Edge Function) returns approved rows only.

alter table public.compassion_messages
  add column if not exists reply text,
  add column if not exists replied_at timestamptz;

alter table public.compassion_messages
  drop constraint if exists compassion_messages_reply_length;
alter table public.compassion_messages
  add constraint compassion_messages_reply_length
    check (reply is null or char_length(btrim(reply)) between 2 and 1000);

comment on column public.compassion_messages.reply is
  'Public reply from Pamella Grear, written in the signed-in admin dashboard.';
