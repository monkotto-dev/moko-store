-- Moko Store — Milestone 2 Relational Schema (ADR-0001)
-- Target: Dedicated Supabase PostgreSQL project for Moko Store (Thongju, Imphal - 795003)
-- Security: Strict RLS enabled on all tables. Guest (anon) traffic is INSERT-only / RPC-only
--           so shoppers can never read other customers' PII, orders, or inquiries.
--           Card numbers and CVVs are NEVER stored in the database.

create extension if not exists pgcrypto;

-- 1. Orders
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  fulfillment text not null check (fulfillment in ('delivery', 'pickup')),
  payment_method text not null check (payment_method in ('upi', 'card', 'cod')),
  payment_detail_label text not null,
  customer_name text not null check (char_length(trim(customer_name)) > 0),
  customer_phone text not null check (char_length(trim(customer_phone)) >= 10),
  customer_email text not null check (position('@' in customer_email) > 1),
  destination_summary text not null,
  pickup_slot text,
  subtotal_inr integer not null check (subtotal_inr >= 0),
  discount_inr integer not null default 0 check (discount_inr >= 0),
  shipping_inr integer not null default 0 check (shipping_inr >= 0),
  total_inr integer not null check (total_inr >= 0),
  promo_code text,
  order_note text,
  status text not null default 'Confirmed — Preparing Shipment',
  cancelled boolean not null default false,
  placed_at timestamptz not null default now()
);

-- 2. Order Line Items
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id text not null,
  sku text not null,
  name text not null,
  variant_label text not null,
  quantity integer not null check (quantity between 1 and 20),
  unit_price_inr integer not null check (unit_price_inr >= 0)
);

create index if not exists idx_order_items_order_id on public.order_items(order_id);
create index if not exists idx_orders_placed_at on public.orders(placed_at desc);

-- 3. Showroom & Bulk Hardware Inquiries
create table if not exists public.showroom_inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) > 0),
  contact text not null check (char_length(trim(contact)) > 0),
  topic text not null,
  message text not null check (char_length(trim(message)) > 0),
  created_at timestamptz not null default now()
);

-- 4. Newsletter Subscribers
create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (position('@' in email) > 1),
  created_at timestamptz not null default now()
);

-- Enable Row-Level Security on every table
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.showroom_inquiries enable row level security;
alter table public.newsletter_subscribers enable row level security;

-- Guest (anon) INSERT-only policies for inquiries and newsletter (no public SELECT)
drop policy if exists "anon_insert_showroom_inquiries" on public.showroom_inquiries;
create policy "anon_insert_showroom_inquiries"
  on public.showroom_inquiries
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "anon_insert_newsletter" on public.newsletter_subscribers;
create policy "anon_insert_newsletter"
  on public.newsletter_subscribers
  for insert
  to anon, authenticated
  with check (true);

-- Atomic Guest Order RPC (inserts order + line items in one transaction without exposing SELECT)
create or replace function public.create_guest_order(
  p_order jsonb,
  p_items jsonb
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_id uuid;
  v_order_number text;
begin
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Order must include at least one item';
  end if;

  v_order_number := coalesce(nullif(trim(p_order->>'orderNumber'), ''), 'MOKO-' || upper(substr(gen_random_uuid()::text, 1, 6)));

  insert into public.orders (
    order_number,
    fulfillment,
    payment_method,
    payment_detail_label,
    customer_name,
    customer_phone,
    customer_email,
    destination_summary,
    pickup_slot,
    subtotal_inr,
    discount_inr,
    shipping_inr,
    total_inr,
    promo_code,
    order_note,
    status
  ) values (
    v_order_number,
    p_order->>'fulfillment',
    p_order->>'paymentMethod',
    p_order->>'paymentDetailLabel',
    p_order->>'customerName',
    p_order->>'customerPhone',
    p_order->>'customerEmail',
    p_order->>'destinationSummary',
    nullif(p_order->>'pickupSlot', ''),
    (p_order->>'subtotalInr')::integer,
    coalesce((p_order->>'discountInr')::integer, 0),
    coalesce((p_order->>'shippingInr')::integer, 0),
    (p_order->>'totalInr')::integer,
    nullif(p_order->>'promoCode', ''),
    nullif(p_order->>'orderNote', ''),
    coalesce(nullif(p_order->>'status', ''), 'Confirmed — Preparing Shipment')
  )
  returning id into v_order_id;

  insert into public.order_items (
    order_id,
    product_id,
    sku,
    name,
    variant_label,
    quantity,
    unit_price_inr
  )
  select
    v_order_id,
    item->>'productId',
    item->>'sku',
    item->>'name',
    item->>'variantLabel',
    (item->>'quantity')::integer,
    (item->>'unitPriceInr')::integer
  from jsonb_array_elements(p_items) as item;

  return v_order_number;
end;
$$;

revoke all on function public.create_guest_order(jsonb, jsonb) from public;
grant execute on function public.create_guest_order(jsonb, jsonb) to anon, authenticated;
