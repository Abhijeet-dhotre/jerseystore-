-- =========================================================================
-- PEREIRA JERSEYS — SUPABASE SCHEMA, CONSTRAINTS, RLS & STORAGE POLICIES
-- Safe to run on existing project `pereira-jerseys` (idempotent DDL).
-- Run in Supabase SQL Editor as postgres / project owner.
-- =========================================================================

-- 1. Helper function to check admin membership safely under RLS
create or replace function public.is_admin(uid uuid)
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.admin_users where user_id = uid
  );
$$;

-- 2. Ensure core tables exist (preserves existing data)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text not null default '',
  address text not null default '',
  city text not null default '',
  state text not null default '',
  pincode text not null default '',
  country text not null default 'India',
  created_at timestamptz not null default now()
);

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.store_settings (
  id int primary key default 1,
  announcement text not null default '',
  updated_at timestamptz not null default now()
);

-- 3. NEW: Products table (replaces localStorage Admin Catalog & Drops)
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  sku text unique not null,
  title text not null,
  team text not null,
  rack_id text not null default 'premier-league',
  rack_name text not null default 'Premier League',
  kit_label text not null default 'New Drop',
  fan_price numeric(10,2) not null default 999 check (fan_price >= 0),
  player_price numeric(10,2) not null default 1499 check (player_price >= 0),
  img_front_url text not null,
  img_back_url text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 4. Orders table + new columns for customisation & Razorpay verification
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_ref text unique not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  customer_name text not null,
  customer_email text not null default '',
  phone text not null,
  address text not null default '',
  city text not null default '',
  state text not null default '',
  pincode text not null default '',
  country text not null default 'India',
  items jsonb not null default '[]'::jsonb,
  customisation_summary text not null default '',
  promo_code text,
  subtotal numeric(10,2) not null default 0,
  discount numeric(10,2) not null default 0,
  shipping numeric(10,2) not null default 0,
  total numeric(10,2) not null default 0,
  currency text not null default 'INR',
  payment_method text not null default 'Razorpay',
  razorpay_order_id text,
  razorpay_payment_id text,
  paid_at timestamptz,
  status text not null default 'Awaiting payment',
  created_at timestamptz not null default now()
);

-- Add new columns safely if `orders` already existed in live project
alter table public.orders add column if not exists customer_email text not null default '';
alter table public.orders add column if not exists customisation_summary text not null default '';
alter table public.orders add column if not exists promo_code text;
alter table public.orders add column if not exists razorpay_order_id text;
alter table public.orders add column if not exists razorpay_payment_id text;
alter table public.orders add column if not exists paid_at timestamptz;

create index if not exists idx_orders_user_id on public.orders(user_id);
create index if not exists idx_orders_rzp_order_id on public.orders(razorpay_order_id);
create index if not exists idx_products_active on public.products(active);

-- 5. CHECK constraints on orders (amounts >= 0, valid status enum, item qty 1-10)
alter table public.orders drop constraint if exists orders_amounts_non_negative;
alter table public.orders add constraint orders_amounts_non_negative
  check (subtotal >= 0 and discount >= 0 and shipping >= 0 and total >= 0);

alter table public.orders drop constraint if exists orders_status_enum;
alter table public.orders add constraint orders_status_enum
  check (status in ('Awaiting payment', 'Paid', 'Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'));

create or replace function public.validate_order_items_qty(items_json jsonb)
returns boolean
language plpgsql
immutable
as $$
declare
  elem jsonb;
  q int;
begin
  if jsonb_typeof(items_json) <> 'array' or jsonb_array_length(items_json) < 1 then
    return false;
  end if;
  for elem in select * from jsonb_array_elements(items_json)
  loop
    q := coalesce((elem->>'qty')::int, 0);
    if q < 1 or q > 10 then
      return false;
    end if;
  end loop;
  return true;
end;
$$;

alter table public.orders drop constraint if exists orders_items_qty_check;
alter table public.orders add constraint orders_items_qty_check
  check (public.validate_order_items_qty(items));

-- 6. ROW LEVEL SECURITY (RLS)
alter table public.profiles enable row level security;
alter table public.admin_users enable row level security;
alter table public.store_settings enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;

-- PROFILES: customer owns their own row; admin can view all
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin" on public.profiles
  for select using (id = auth.uid() or public.is_admin(auth.uid()));

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert with check (id = auth.uid());

drop policy if exists "profiles_update_own_or_admin" on public.profiles;
create policy "profiles_update_own_or_admin" on public.profiles
  for update using (id = auth.uid() or public.is_admin(auth.uid()))
  with check (id = auth.uid() or public.is_admin(auth.uid()));

-- ADMIN_USERS: read own membership only; ZERO client inserts/updates/deletes
drop policy if exists "admin_users_select_self" on public.admin_users;
create policy "admin_users_select_self" on public.admin_users
  for select using (user_id = auth.uid());
-- (No INSERT/UPDATE/DELETE policy -> all client writes are denied by default.)

-- STORE_SETTINGS: public read, admin write
drop policy if exists "store_settings_public_read" on public.store_settings;
create policy "store_settings_public_read" on public.store_settings
  for select using (true);

drop policy if exists "store_settings_admin_write" on public.store_settings;
create policy "store_settings_admin_write" on public.store_settings
  for all using (public.is_admin(auth.uid()))
  with check (public.is_admin(auth.uid()));

-- PRODUCTS: public read active products, admin full CRUD
drop policy if exists "products_public_read" on public.products;
create policy "products_public_read" on public.products
  for select using (active = true or public.is_admin(auth.uid()));

drop policy if exists "products_admin_insert" on public.products;
create policy "products_admin_insert" on public.products
  for insert with check (public.is_admin(auth.uid()));

drop policy if exists "products_admin_update" on public.products;
create policy "products_admin_update" on public.products
  for update using (public.is_admin(auth.uid()))
  with check (public.is_admin(auth.uid()));

drop policy if exists "products_admin_delete" on public.products;
create policy "products_admin_delete" on public.products
  for delete using (public.is_admin(auth.uid()));

-- ORDERS: customer reads own orders only; admin reads/updates all.
-- NOTE: Client INSERT is intentionally NOT granted — orders are created ONLY
-- by the Cloudflare Worker using SUPABASE_SERVICE_ROLE_KEY so prices/promos
-- cannot be tampered with in the browser.
drop policy if exists "orders_select_own_or_admin" on public.orders;
create policy "orders_select_own_or_admin" on public.orders
  for select using (user_id = auth.uid() or public.is_admin(auth.uid()));

drop policy if exists "orders_admin_update" on public.orders;
create policy "orders_admin_update" on public.orders
  for update using (public.is_admin(auth.uid()))
  with check (public.is_admin(auth.uid()));

-- 7. SUPABASE STORAGE BUCKET (`product-images`) FOR ADMIN CATALOG UPLOADS
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = true;

drop policy if exists "product_images_public_read" on storage.objects;
create policy "product_images_public_read" on storage.objects
  for select using (bucket_id = 'product-images');

drop policy if exists "product_images_admin_upload" on storage.objects;
create policy "product_images_admin_upload" on storage.objects
  for insert with check (bucket_id = 'product-images' and public.is_admin(auth.uid()));

drop policy if exists "product_images_admin_delete" on storage.objects;
create policy "product_images_admin_delete" on storage.objects
  for delete using (bucket_id = 'product-images' and public.is_admin(auth.uid()));
