-- Pamella can answer a message on the public wall. One reply per message,
-- editable and removable from #/admin. A reply is public only while its
-- message is approved; the public Edge Function never returns pending rows.

alter table public.compassion_messages
  add column if not exists reply text,
  add column if not exists replied_at timestamptz;

alter table public.compassion_messages
  drop constraint if exists compassion_messages_reply_length;
alter table public.compassion_messages
  add constraint compassion_messages_reply_length
    check (reply is null or char_length(btrim(reply)) between 2 and 1000);

comment on column public.compassion_messages.reply is
  'Public reply from Pamella Grear, written in the #/admin moderation page.';

-- Moderation can remove spam outright, not only leave it unapproved.
grant delete on table public.compassion_messages to service_role;

drop policy if exists "service role removes compassion messages" on public.compassion_messages;
create policy "service role removes compassion messages"
  on public.compassion_messages for delete to service_role using (true);

create index if not exists compassion_messages_pending_created_idx
  on public.compassion_messages (created_at desc)
  where approved = false;
