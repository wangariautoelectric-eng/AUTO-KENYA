-- AUTO KENYA initial database foundation
-- Run in Supabase SQL Editor after reviewing. Never expose service_role keys in the browser.

create extension if not exists pgcrypto;

do $$ begin
  create type public.app_role as enum ('customer','seller','admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.order_status as enum ('pending','accepted','rejected','processing','ready','completed','cancelled');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.payment_status as enum ('unconfirmed','paid','part_paid','refunded');
exception when duplicate_object then null; end $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  role public.app_role not null default 'customer',
  created_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.shops (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id),
  name text not null,
  slug text not null unique,
  phone text,
  email text,
  county text,
  town text,
  address text,
  description text,
  logo_url text,
  is_approved boolean not null default false,
  is_active boolean not null default true,
  subscription_status text not null default 'pending',
  created_at timestamptz not null default now()
);

-- Admin-configurable capacity. NULL means no fixed cap.
create table if not exists public.category_capacity (
  category_id uuid primary key references public.categories(id) on delete cascade,
  seller_limit integer check (seller_limit is null or seller_limit >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.shop_categories (
  shop_id uuid not null references public.shops(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete cascade,
  primary key (shop_id, category_id)
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  category_id uuid references public.categories(id),
  name text not null,
  description text,
  part_number text,
  vehicle_make text,
  vehicle_model text,
  vehicle_year_from integer,
  vehicle_year_to integer,
  engine_code text,
  condition text not null default 'New',
  price_kes numeric(12,2) not null check (price_kes >= 0),
  availability text not null default 'available',
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  storage_path text not null,
  alt_text text,
  sort_order integer not null default 0,
  is_approved boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_id uuid references public.profiles(id),
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  vehicle_details text not null,
  shop_id uuid not null references public.shops(id),
  status public.order_status not null default 'pending',
  payment_status public.payment_status not null default 'unconfirmed',
  payment_method text,
  payment_reference text,
  seller_notes text,
  subtotal_kes numeric(12,2) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name_snapshot text not null,
  unit_price_kes numeric(12,2) not null,
  quantity integer not null default 1 check (quantity > 0),
  line_total_kes numeric(12,2) not null
);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  plan_name text not null default 'Basic',
  fee_kes numeric(12,2) not null default 2000,
  billing_period text not null default 'monthly',
  status text not null default 'pending',
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.subscription_payments (
  id uuid primary key default gen_random_uuid(),
  subscription_id uuid not null references public.subscriptions(id) on delete cascade,
  amount_kes numeric(12,2) not null check (amount_kes > 0),
  payment_method text,
  payment_reference text,
  paid_at timestamptz,
  recorded_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create index if not exists products_shop_idx on public.products(shop_id);
create index if not exists products_category_idx on public.products(category_id);
create index if not exists orders_shop_idx on public.orders(shop_id);
create index if not exists orders_customer_idx on public.orders(customer_id);

-- Security helpers. Admin role is assigned manually by a trusted operator in SQL.
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select exists(select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin') $$;

create or replace function public.owns_shop(target_shop uuid)
returns boolean language sql stable security definer set search_path = public
as $$ select exists(select 1 from public.shops s where s.id = target_shop and s.owner_id = auth.uid()) $$;

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.shops enable row level security;
alter table public.category_capacity enable row level security;
alter table public.shop_categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.subscriptions enable row level security;
alter table public.subscription_payments enable row level security;

drop policy if exists "profiles read own or admin" on public.profiles;
create policy "profiles read own or admin" on public.profiles for select using (id = auth.uid() or public.is_admin());
drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "public read active categories" on public.categories;
create policy "public read active categories" on public.categories for select using (is_active or public.is_admin());
drop policy if exists "public read approved shops" on public.shops;
create policy "public read approved shops" on public.shops for select using ((is_approved and is_active) or owner_id = auth.uid() or public.is_admin());
drop policy if exists "seller create shop" on public.shops;
create policy "seller create shop" on public.shops for insert with check (owner_id = auth.uid());
drop policy if exists "owner or admin update shop" on public.shops;
create policy "owner or admin update shop" on public.shops for update using (owner_id = auth.uid() or public.is_admin()) with check (owner_id = auth.uid() or public.is_admin());

drop policy if exists "public read shop categories" on public.shop_categories;
create policy "public read shop categories" on public.shop_categories for select using (exists(select 1 from public.shops s where s.id = shop_id and s.is_approved and s.is_active) or public.owns_shop(shop_id) or public.is_admin());
drop policy if exists "public read capacity" on public.category_capacity;
create policy "public read capacity" on public.category_capacity for select using (true);
drop policy if exists "admin manage capacity" on public.category_capacity;
create policy "admin manage capacity" on public.category_capacity for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "public read published products" on public.products;
create policy "public read published products" on public.products for select using ((is_published and exists(select 1 from public.shops s where s.id = shop_id and s.is_approved and s.is_active)) or public.owns_shop(shop_id) or public.is_admin());
drop policy if exists "seller insert own products" on public.products;
create policy "seller insert own products" on public.products for insert with check (public.owns_shop(shop_id));
drop policy if exists "seller update own products" on public.products;
create policy "seller update own products" on public.products for update using (public.owns_shop(shop_id) or public.is_admin()) with check (public.owns_shop(shop_id) or public.is_admin());
drop policy if exists "seller delete own products" on public.products;
create policy "seller delete own products" on public.products for delete using (public.owns_shop(shop_id) or public.is_admin());

drop policy if exists "public read approved images" on public.product_images;
create policy "public read approved images" on public.product_images for select using (is_approved or exists(select 1 from public.products p where p.id = product_id and public.owns_shop(p.shop_id)) or public.is_admin());
drop policy if exists "seller manage own images" on public.product_images;
create policy "seller manage own images" on public.product_images for all using (exists(select 1 from public.products p where p.id = product_id and public.owns_shop(p.shop_id)) or public.is_admin()) with check (exists(select 1 from public.products p where p.id = product_id and public.owns_shop(p.shop_id)) or public.is_admin());

drop policy if exists "customer create order" on public.orders;
create policy "customer create order" on public.orders for insert with check (customer_id is null or customer_id = auth.uid());
drop policy if exists "customer or seller read order" on public.orders;
create policy "customer or seller read order" on public.orders for select using (customer_id = auth.uid() or public.owns_shop(shop_id) or public.is_admin());
drop policy if exists "seller update own order" on public.orders;
create policy "seller update own order" on public.orders for update using (public.owns_shop(shop_id) or public.is_admin()) with check (public.owns_shop(shop_id) or public.is_admin());

drop policy if exists "customer or seller read order items" on public.order_items;
create policy "customer or seller read order items" on public.order_items for select using (exists(select 1 from public.orders o where o.id = order_id and (o.customer_id = auth.uid() or public.owns_shop(o.shop_id) or public.is_admin())));
drop policy if exists "customer create order items" on public.order_items;
create policy "customer create order items" on public.order_items for insert with check (exists(select 1 from public.orders o where o.id = order_id and (o.customer_id = auth.uid() or public.is_admin())));

drop policy if exists "seller read own subscriptions" on public.subscriptions;
create policy "seller read own subscriptions" on public.subscriptions for select using (public.owns_shop(shop_id) or public.is_admin());
drop policy if exists "admin manage subscriptions" on public.subscriptions;
create policy "admin manage subscriptions" on public.subscriptions for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "seller read own subscription payments" on public.subscription_payments;
create policy "seller read own subscription payments" on public.subscription_payments for select using (exists(select 1 from public.subscriptions sub where sub.id = subscription_id and (public.owns_shop(sub.shop_id) or public.is_admin())));
drop policy if exists "admin manage subscription payments" on public.subscription_payments;
create policy "admin manage subscription payments" on public.subscription_payments for all using (public.is_admin()) with check (public.is_admin());

-- Storage bucket for product photos (public read, authenticated uploads are further restricted by application policy).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

-- Starter categories
insert into public.categories(name, slug, description) values
('Electrical','electrical','Automotive electrical parts'),
('Engine parts','engine-parts','Engine and fuel system components'),
('Body parts','body-parts','Exterior and interior body components'),
('Suspension','suspension','Suspension and steering components'),
('Braking','braking','Brake system components'),
('Cooling','cooling','Cooling system components')
on conflict (slug) do nothing;

-- IMPORTANT: This schema is a starting point, not a finished production security audit.
-- Before accepting real orders, add server-side order creation (Edge Function/RPC) to validate
-- price snapshots, shop approval, product availability, order number uniqueness and anti-spam.
-- Add Storage object policies based on authenticated shop ownership.
