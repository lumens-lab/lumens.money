
-- =========================================================================
-- PROFILES
-- =========================================================================
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  avatar_url text,
  phone text,
  bio text,
  last_seen timestamptz default now(),
  created_at timestamptz default now()
);
grant select on public.profiles to anon, authenticated;
grant insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;

create policy "profiles_select_all" on public.profiles for select using (true);
create policy "profiles_insert_self" on public.profiles for insert to authenticated with check (auth.uid() = id);
create policy "profiles_update_self" on public.profiles for update to authenticated using (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'display_name', new.raw_user_meta_data->>'full_name', split_part(new.email,'@',1)),
    new.raw_user_meta_data->>'avatar_url'
  ) on conflict (id) do nothing;
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =========================================================================
-- CONTACTS
-- =========================================================================
create type public.contact_status as enum ('pending','accepted','blocked');

create table public.contacts (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  contact_user_id uuid not null references auth.users(id) on delete cascade,
  status public.contact_status not null default 'pending',
  created_at timestamptz default now(),
  unique (owner_id, contact_user_id)
);
grant select, insert, update, delete on public.contacts to authenticated;
grant all on public.contacts to service_role;
alter table public.contacts enable row level security;

create policy "contacts_select_own" on public.contacts for select to authenticated
  using (owner_id = auth.uid() or contact_user_id = auth.uid());
create policy "contacts_insert_own" on public.contacts for insert to authenticated
  with check (owner_id = auth.uid());
create policy "contacts_update_own" on public.contacts for update to authenticated
  using (owner_id = auth.uid() or contact_user_id = auth.uid());
create policy "contacts_delete_own" on public.contacts for delete to authenticated
  using (owner_id = auth.uid());

-- =========================================================================
-- CONVERSATIONS + MEMBERS
-- =========================================================================
create type public.conversation_type as enum ('direct','group');

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  type public.conversation_type not null default 'direct',
  name text,
  avatar_url text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz default now(),
  last_message_at timestamptz default now()
);
grant select, insert, update on public.conversations to authenticated;
grant all on public.conversations to service_role;
alter table public.conversations enable row level security;

create table public.conversation_members (
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member',
  joined_at timestamptz default now(),
  last_read_at timestamptz default now(),
  primary key (conversation_id, user_id)
);
grant select, insert, update, delete on public.conversation_members to authenticated;
grant all on public.conversation_members to service_role;
alter table public.conversation_members enable row level security;

-- Security definer helper to avoid RLS recursion
create or replace function public.is_conversation_member(_conv uuid, _user uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.conversation_members
    where conversation_id = _conv and user_id = _user
  )
$$;

create policy "conversations_select_member" on public.conversations for select to authenticated
  using (public.is_conversation_member(id, auth.uid()));
create policy "conversations_insert_auth" on public.conversations for insert to authenticated
  with check (created_by = auth.uid());
create policy "conversations_update_member" on public.conversations for update to authenticated
  using (public.is_conversation_member(id, auth.uid()));

create policy "members_select_if_member" on public.conversation_members for select to authenticated
  using (public.is_conversation_member(conversation_id, auth.uid()));
create policy "members_insert_self_or_creator" on public.conversation_members for insert to authenticated
  with check (
    user_id = auth.uid()
    or exists (select 1 from public.conversations c where c.id = conversation_id and c.created_by = auth.uid())
  );
create policy "members_update_self" on public.conversation_members for update to authenticated
  using (user_id = auth.uid());
create policy "members_delete_self" on public.conversation_members for delete to authenticated
  using (user_id = auth.uid());

-- =========================================================================
-- MESSAGES
-- =========================================================================
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  body text,
  attachment_url text,
  reply_to uuid references public.messages(id) on delete set null,
  created_at timestamptz default now(),
  edited_at timestamptz,
  deleted_at timestamptz
);
create index messages_conv_created_idx on public.messages(conversation_id, created_at desc);
grant select, insert, update on public.messages to authenticated;
grant all on public.messages to service_role;
alter table public.messages enable row level security;

create policy "messages_select_member" on public.messages for select to authenticated
  using (public.is_conversation_member(conversation_id, auth.uid()));
create policy "messages_insert_member" on public.messages for insert to authenticated
  with check (sender_id = auth.uid() and public.is_conversation_member(conversation_id, auth.uid()));
create policy "messages_update_sender" on public.messages for update to authenticated
  using (sender_id = auth.uid());

-- Bump conversation last_message_at on insert
create or replace function public.bump_conversation_ts()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  update public.conversations set last_message_at = new.created_at where id = new.conversation_id;
  return new;
end $$;

create trigger messages_bump_ts
  after insert on public.messages
  for each row execute function public.bump_conversation_ts();

-- =========================================================================
-- CALLS
-- =========================================================================
create type public.call_type as enum ('audio','video','group');

create table public.calls (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid references public.conversations(id) on delete set null,
  room_name text not null,
  type public.call_type not null default 'video',
  started_by uuid references auth.users(id) on delete set null,
  started_at timestamptz default now(),
  ended_at timestamptz,
  participants jsonb default '[]'::jsonb
);
grant select, insert, update on public.calls to authenticated;
grant all on public.calls to service_role;
alter table public.calls enable row level security;

create policy "calls_select_member_or_self" on public.calls for select to authenticated
  using (
    started_by = auth.uid()
    or (conversation_id is not null and public.is_conversation_member(conversation_id, auth.uid()))
  );
create policy "calls_insert_auth" on public.calls for insert to authenticated
  with check (started_by = auth.uid());
create policy "calls_update_starter" on public.calls for update to authenticated
  using (started_by = auth.uid());

-- =========================================================================
-- PUSH SUBSCRIPTIONS
-- =========================================================================
create table public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  created_at timestamptz default now()
);
grant select, insert, update, delete on public.push_subscriptions to authenticated;
grant all on public.push_subscriptions to service_role;
alter table public.push_subscriptions enable row level security;

create policy "push_select_own" on public.push_subscriptions for select to authenticated using (user_id = auth.uid());
create policy "push_insert_own" on public.push_subscriptions for insert to authenticated with check (user_id = auth.uid());
create policy "push_delete_own" on public.push_subscriptions for delete to authenticated using (user_id = auth.uid());

-- =========================================================================
-- REALTIME
-- =========================================================================
alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.conversations;
alter publication supabase_realtime add table public.conversation_members;
alter publication supabase_realtime add table public.calls;
