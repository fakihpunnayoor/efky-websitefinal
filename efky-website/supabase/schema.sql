-- =============================================================================
-- EFKY  ·  Supabase schema  (v3 — accounts, guests, UPI, gift cards)
--
-- HOW TO RUN: Supabase Dashboard -> SQL Editor -> New query -> paste this whole
-- file -> Run.  It is safe to run more than once, and it also upgrades the earlier
-- (v1, no-login) version if you had already run that.
--
-- What it creates
--   addresses  – delivery addresses, one set per account
--   orders     – every order, tied to the account that placed it. The first columns
--                (customer_phone, address_text, product_ids, payment_mode) are the
--                readable "sheet" of each order: phone number, address, product
--                number(s) and payment mode.
--   carts      – the shopping cart, one row per account
--
-- How privacy works
--   Every row has a user_id (filled in automatically by the database from the
--   person's login token — the website cannot choose or fake it).
--   Row Level Security then only ever lets a signed-in person see or change rows
--   whose user_id is THEIR OWN id. Visitors who are not signed in can touch nothing.
-- =============================================================================


-- ---------------------------------------------------------------------------
-- 1) Tables
-- ---------------------------------------------------------------------------
create table if not exists public.addresses (
  id          uuid primary key,
  user_id     uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  name        text        not null,
  phone       text,
  house       text        not null,               -- House no. / Building name
  area        text        not null,               -- Area / Road name
  pincode     text        not null check (pincode ~ '^[0-9]{6}$'),
  city        text        not null,
  state       text        not null,
  landmark    text,
  created_at  timestamptz not null default now()
);

create table if not exists public.orders (
  id               text primary key check (id ~ '^EF-[A-Z0-9]{6}$'),   -- e.g. EF-7K3M9Q
  created_at       timestamptz   not null default now(),
  -- ---- the readable "sheet" ------------------------------------------------
  customer_name    text,
  customer_phone   text,                              -- phone number
  address_text     text,                              -- full address on one line
  product_ids      text,                              -- Product ID(s), e.g. 'G7K2A, B3X9M'
  payment_mode     text,                              -- 'Cash on Delivery' | 'UPI' | 'WhatsApp'
  total            numeric(10,2) not null check (total >= 0),         -- Total Amount
  -- ---- details ---------------------------------------------------------------
  -- pending   = UPI / WhatsApp order waiting for our team to confirm
  -- packing   = confirmed (Cash on Delivery orders start here)
  -- shipped / delivered = you update these from the dashboard
  status           text          not null default 'packing'
                   check (status in ('pending', 'packing', 'shipped', 'delivered')),
  payment_method   text          not null check (payment_method in ('cod', 'whatsapp', 'upi')),
  -- [{ productId, name, size, qty, price, mrp, image, ... }]
  items            jsonb         not null
                   check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) > 0),
  amount           numeric(10,2) not null check (amount >= 0),        -- Amount (list price)
  offer_price      numeric(10,2) not null check (offer_price >= 0),   -- Offer Price
  service_charge   numeric(10,2) not null default 0 check (service_charge >= 0),
  delivery_charge  numeric(10,2) not null default 0 check (delivery_charge >= 0),
  gift_code        text,                                              -- gift card used, if any
  discount_amount  numeric(10,2) not null default 0 check (discount_amount >= 0),
  address          jsonb         not null,                            -- copy of the delivery address
  user_id          uuid          not null default auth.uid() references auth.users (id) on delete cascade
);

create table if not exists public.carts (
  user_id     uuid        primary key default auth.uid() references auth.users (id) on delete cascade,
  items       jsonb       not null default '[]'::jsonb check (jsonb_typeof(items) = 'array'),
  updated_at  timestamptz not null default now()
);


-- ---------------------------------------------------------------------------
-- 2) Clean out old rules (the v1 shared-browser-id ones, and these same ones
--    from a previous run) so they can be re-created below
-- ---------------------------------------------------------------------------
drop policy if exists "addresses_select_own" on public.addresses;
drop policy if exists "addresses_insert_own" on public.addresses;
drop policy if exists "addresses_update_own" on public.addresses;
drop policy if exists "addresses_delete_own" on public.addresses;
drop policy if exists "orders_select_own"    on public.orders;
drop policy if exists "orders_insert_own"    on public.orders;
drop policy if exists "orders_update_own"    on public.orders;
drop policy if exists "carts_select_own"     on public.carts;
drop policy if exists "carts_insert_own"     on public.carts;
drop policy if exists "carts_update_own"     on public.carts;
drop policy if exists "carts_delete_own"     on public.carts;

drop function if exists public.client_id();


-- ---------------------------------------------------------------------------
-- 3) Upgrade from v1: those tables had a client_id instead of user_id.
--    Rows saved before accounts existed have no owner, so they are removed
--    (they were test data). On a fresh install this section does nothing.
-- ---------------------------------------------------------------------------
alter table public.addresses add column if not exists user_id uuid default auth.uid() references auth.users (id) on delete cascade;
alter table public.orders    add column if not exists user_id uuid default auth.uid() references auth.users (id) on delete cascade;

alter table public.addresses drop column if exists client_id;
alter table public.orders    drop column if exists client_id;

delete from public.addresses where user_id is null;
delete from public.orders    where user_id is null;

alter table public.addresses alter column user_id set not null;
alter table public.orders    alter column user_id set not null;

-- v2 -> v3: new order columns (a fresh install already has them; these do nothing then)
alter table public.orders add column if not exists customer_name   text;
alter table public.orders add column if not exists customer_phone  text;
alter table public.orders add column if not exists address_text    text;
alter table public.orders add column if not exists product_ids     text;
alter table public.orders add column if not exists payment_mode    text;
alter table public.orders add column if not exists gift_code       text;
alter table public.orders add column if not exists discount_amount numeric(10,2) not null default 0 check (discount_amount >= 0);

-- fill the readable columns for orders that were saved before they existed
update public.orders set payment_mode = case payment_method when 'cod' then 'Cash on Delivery' when 'upi' then 'UPI' else 'WhatsApp' end
  where payment_mode is null;
update public.orders set
  customer_name  = coalesce(customer_name,  address ->> 'name'),
  customer_phone = coalesce(customer_phone, address ->> 'phone'),
  address_text   = coalesce(address_text, concat_ws(', ', address ->> 'house', address ->> 'area', address ->> 'city', concat_ws(' - ', address ->> 'state', address ->> 'pincode'))),
  product_ids    = coalesce(product_ids, (select string_agg(i ->> 'productId', ', ') from jsonb_array_elements(items) as i))
  where customer_phone is null or address_text is null or product_ids is null;

-- allow the UPI payment type
alter table public.orders drop constraint if exists orders_payment_method_check;
alter table public.orders add  constraint orders_payment_method_check check (payment_method in ('cod', 'whatsapp', 'upi'));

-- Keep prices honest: the total must add up, and a gift card can never take off more than
-- 15%. (If you add a gift code worth more than 15%, raise 0.15 here to match.)
-- "not valid" = applies to every NEW order; older orders are left alone.
alter table public.orders drop constraint if exists orders_total_matches;
alter table public.orders add  constraint orders_total_matches
  check (total = round(offer_price + service_charge + delivery_charge - discount_amount, 2)) not valid;
alter table public.orders drop constraint if exists orders_discount_cap;
alter table public.orders add  constraint orders_discount_cap
  check (discount_amount <= round((offer_price + service_charge + delivery_charge) * 0.15, 2)) not valid;
alter table public.orders drop constraint if exists orders_discount_needs_code;
alter table public.orders add  constraint orders_discount_needs_code
  check (discount_amount = 0 or gift_code is not null) not valid;

create index if not exists addresses_user_idx on public.addresses (user_id, created_at);
create index if not exists orders_user_idx    on public.orders (user_id, created_at desc);


-- ---------------------------------------------------------------------------
-- 4) Row Level Security: a signed-in person only touches their own rows
-- ---------------------------------------------------------------------------
alter table public.addresses enable row level security;
alter table public.orders    enable row level security;
alter table public.carts     enable row level security;

-- addresses: full control over your own
create policy "addresses_select_own" on public.addresses
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "addresses_insert_own" on public.addresses
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "addresses_update_own" on public.addresses
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "addresses_delete_own" on public.addresses
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- orders: place an order, read your orders, change the delivery address.
-- (A shopper cannot create an order that is already "shipped"/"delivered".)
create policy "orders_select_own" on public.orders
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "orders_insert_own" on public.orders
  for insert to authenticated
  with check ((select auth.uid()) = user_id and status in ('pending', 'packing'));

create policy "orders_update_own" on public.orders
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- carts: full control over your own
create policy "carts_select_own" on public.carts
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "carts_insert_own" on public.carts
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "carts_update_own" on public.carts
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "carts_delete_own" on public.carts
  for delete to authenticated
  using ((select auth.uid()) = user_id);


-- ---------------------------------------------------------------------------
-- 5) Table privileges.
--    Visitors who are not signed in ("anon") get nothing at all.
--    On orders a signed-in shopper may only change the delivery address (and the
--    readable copies of it), never the status, totals or items.
-- ---------------------------------------------------------------------------
revoke all on public.addresses from anon, authenticated;
revoke all on public.orders    from anon, authenticated;
revoke all on public.carts     from anon, authenticated;

grant select, insert, update, delete on public.addresses to authenticated;
grant select, insert                 on public.orders    to authenticated;
grant update (address, customer_name, customer_phone, address_text) on public.orders to authenticated;
grant select, insert, update, delete on public.carts     to authenticated;


-- =============================================================================
-- Handy for you (the shop owner) — run in the SQL Editor to move an order along:
--
--   update public.orders set status = 'shipped'   where id = 'EF-7K3M9Q';
--   update public.orders set status = 'delivered' where id = 'EF-7K3M9Q';
--   update public.orders set status = 'packing'   where id = 'EF-7K3M9Q';  -- after a WhatsApp order is confirmed
--
-- or just edit the "status" cell in Table Editor -> orders.
-- To see who placed an order: copy its user_id and look it up under
-- Authentication -> Users.
-- =============================================================================
