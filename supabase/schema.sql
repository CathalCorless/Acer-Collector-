-- Acer Collector: accounts, friends and shared collections.
-- Paste all of this into Supabase → SQL Editor → New query → Run.
-- Safe to run once on a new project.

-- Profiles: one per account. Usernames are how friends find each other.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_]{3,20}$'),
  display_name text check (char_length(display_name) <= 40),
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

create policy "Signed-in users can see profiles" on public.profiles
  for select to authenticated using (true);
create policy "Create your own profile" on public.profiles
  for insert to authenticated with check (id = (select auth.uid()));
create policy "Edit your own profile" on public.profiles
  for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Friendships: a request from requester to addressee, accepted by the addressee.
create table public.friendships (
  requester uuid not null references public.profiles (id) on delete cascade,
  addressee uuid not null references public.profiles (id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted')),
  created_at timestamptz not null default now(),
  primary key (requester, addressee),
  check (requester <> addressee)
);
-- Only one friendship per pair, whichever way round it was sent.
create unique index friendships_pair on public.friendships (least(requester, addressee), greatest(requester, addressee));
alter table public.friendships enable row level security;

create policy "See your own friendships" on public.friendships
  for select to authenticated using ((select auth.uid()) in (requester, addressee));
create policy "Send a friend request" on public.friendships
  for insert to authenticated with check (requester = (select auth.uid()) and status = 'pending');
create policy "Accept a request sent to you" on public.friendships
  for update to authenticated using (addressee = (select auth.uid())) with check (addressee = (select auth.uid()));
create policy "Remove or decline a friendship" on public.friendships
  for delete to authenticated using ((select auth.uid()) in (requester, addressee));
-- The only column anyone may change is status.
revoke update on public.friendships from authenticated, anon;
grant update (status) on public.friendships to authenticated;

create function public.are_friends(a uuid, b uuid) returns boolean
  language sql stable set search_path = '' as $$
  select exists (
    select 1 from public.friendships f
    where f.status = 'accepted'
      and ((f.requester = a and f.addressee = b) or (f.requester = b and f.addressee = a))
  );
$$;

-- Shared trees: the basic details of each tree, visible to you and your friends.
-- Prices, notes, locations and photos are never uploaded.
create table public.shared_trees (
  owner uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  id text not null check (char_length(id) <= 64),
  cultivar text not null check (char_length(cultivar) <= 80),
  species text check (char_length(species) <= 80),
  nickname text check (char_length(nickname) <= 60),
  planting text check (char_length(planting) <= 20),
  height_cm integer check (height_cm between 0 and 5000),
  acquired_on text check (char_length(acquired_on) <= 10),
  updated_at timestamptz not null default now(),
  primary key (owner, id)
);
alter table public.shared_trees enable row level security;

create policy "You and your friends can see your trees" on public.shared_trees
  for select to authenticated
  using (owner = (select auth.uid()) or public.are_friends((select auth.uid()), owner));
create policy "Add your own trees" on public.shared_trees
  for insert to authenticated with check (owner = (select auth.uid()));
create policy "Update your own trees" on public.shared_trees
  for update to authenticated using (owner = (select auth.uid())) with check (owner = (select auth.uid()));
create policy "Remove your own trees" on public.shared_trees
  for delete to authenticated using (owner = (select auth.uid()));

-- Lets people delete their own account (and, through the cascades, everything above).
create function public.delete_my_account() returns void
  language sql security definer set search_path = '' as $$
  delete from auth.users where id = auth.uid();
$$;
revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
