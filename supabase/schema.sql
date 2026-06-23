-- ============================================================
-- Manna Beach Resort — Supabase Schema
-- Run this in the SQL Editor (Dashboard → SQL Editor)
-- ============================================================

-- ── 1. ORDERS ────────────────────────────────────────────────
-- Stores every completed order from the checkout flow
create table if not exists public.orders (
  id             uuid default gen_random_uuid() primary key,
  created_at     timestamptz default now() not null,
  customer_name  text not null default 'Guest',
  customer_email text not null,
  location       text not null default '',
  gps            jsonb,                         -- { lat, lng }
  notes          text default '',
  items          jsonb not null default '[]',    -- [{ id, name, qty, price }]
  total          numeric(10,2) not null default 0,
  status         text not null default 'pending'
                   check (status in ('pending','confirmed','preparing','ready','delivered','cancelled')),
  paystack_reference text,
  user_id        uuid references auth.users(id) on delete set null  -- nullable; guest orders have no user
);

-- Index for admin dashboard filtering
create index if not exists idx_orders_status on public.orders(status);
create index if not exists idx_orders_created on public.orders(created_at desc);
create index if not exists idx_orders_user on public.orders(user_id);


-- ── 2. PROFILES ──────────────────────────────────────────────
-- Auto-created when a user signs up via Supabase Auth
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  created_at  timestamptz default now() not null,
  full_name   text default '',
  avatar_url  text default '',
  phone       text default ''
);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''));
  return new;
end;
$$ language plpgsql security definer;

-- Drop existing trigger if any, then create
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- ── 3. LIKES (per menu item) ─────────────────────────────────
-- One row = one user likes one menu item
create table if not exists public.likes (
  id         uuid default gen_random_uuid() primary key,
  created_at timestamptz default now() not null,
  user_id    uuid not null references auth.users(id) on delete cascade,
  item_id    text not null,  -- matches the menu item id (e.g. 'bg1', 'sf3')
  unique(user_id, item_id)
);

create index if not exists idx_likes_item on public.likes(item_id);
create index if not exists idx_likes_user on public.likes(user_id);


-- ── 4. REVIEWS ───────────────────────────────────────────────
create table if not exists public.reviews (
  id         uuid default gen_random_uuid() primary key,
  created_at timestamptz default now() not null,
  user_id    uuid not null references auth.users(id) on delete cascade,
  item_id    text not null,
  rating     smallint not null check (rating >= 1 and rating <= 5),
  comment    text default '',
  unique(user_id, item_id)  -- one review per user per item
);

create index if not exists idx_reviews_item on public.reviews(item_id);


-- ── 5. FAVOURITE ORDERS ──────────────────────────────────────
-- Users can "star" a past order to easily reorder it
create table if not exists public.favourite_orders (
  id         uuid default gen_random_uuid() primary key,
  created_at timestamptz default now() not null,
  user_id    uuid not null references auth.users(id) on delete cascade,
  order_id   uuid not null references public.orders(id) on delete cascade,
  unique(user_id, order_id)
);

create index if not exists idx_fav_orders_user on public.favourite_orders(user_id);


-- ── 6. LIKE COUNTS VIEW ─────────────────────────────────────
-- Materialized-like view for fast like counts per item
create or replace view public.item_like_counts as
  select item_id, count(*) as like_count
  from public.likes
  group by item_id;


-- ── 7. ROW LEVEL SECURITY ────────────────────────────────────

-- Orders: users can read their own, service role can read all
alter table public.orders enable row level security;

create policy "Users can view own orders"
  on public.orders for select
  using (auth.uid() = user_id);

create policy "Service role full access to orders"
  on public.orders for all
  using (auth.role() = 'service_role');

create policy "Anon can insert orders"
  on public.orders for insert
  with check (true);  -- guest checkout (no auth required)

-- Profiles: users can read/update their own
alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Likes: anyone can read (for counts), users can insert/delete their own
alter table public.likes enable row level security;

create policy "Anyone can view likes"
  on public.likes for select
  using (true);

create policy "Users can insert own likes"
  on public.likes for insert
  with check (auth.uid() = user_id);

create policy "Users can delete own likes"
  on public.likes for delete
  using (auth.uid() = user_id);

-- Reviews: anyone can read, users can insert/update/delete their own
alter table public.reviews enable row level security;

create policy "Anyone can view reviews"
  on public.reviews for select
  using (true);

create policy "Users can insert own reviews"
  on public.reviews for insert
  with check (auth.uid() = user_id);

create policy "Users can update own reviews"
  on public.reviews for update
  using (auth.uid() = user_id);

create policy "Users can delete own reviews"
  on public.reviews for delete
  using (auth.uid() = user_id);

-- Favourite orders: users can manage their own
alter table public.favourite_orders enable row level security;

create policy "Users can view own favourites"
  on public.favourite_orders for select
  using (auth.uid() = user_id);

create policy "Users can insert own favourites"
  on public.favourite_orders for insert
  with check (auth.uid() = user_id);

create policy "Users can delete own favourites"
  on public.favourite_orders for delete
  using (auth.uid() = user_id);
