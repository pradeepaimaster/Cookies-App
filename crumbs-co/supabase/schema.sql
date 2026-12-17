-- Crumbs & Co. database schema for Supabase (Postgres).
-- Run once in the Supabase dashboard → SQL Editor, then run seed.sql.
-- Everything here works on the free plan.
--
-- Security model: row-level security (RLS) is on for every table.
--   profiles  owner can read; owner can change only name and phone
--   products  anyone can read; no browser writes
--   coupons   no browser access at all (only place_order reads them)
--   orders    owner can read; no browser writes. Orders are created only by
--             place_order(), which prices everything from products/coupons.

-- ─────────────────────────── profiles ───────────────────────────
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  name        text not null default '' check (char_length(name) <= 80),
  email       text,
  phone       text check (char_length(phone) <= 15),
  role        text not null default 'customer' check (role in ('customer', 'admin')),
  created_at  timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles: owner reads" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);

create policy "profiles: owner updates" on public.profiles
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- Only name and phone are editable from the browser (role is not).
revoke insert, update, delete on public.profiles from anon, authenticated;
grant update (name, phone) on public.profiles to authenticated;

-- Create the profile when someone signs up (including guests / anonymous users).
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, name, email, phone)
  values (
    new.id,
    left(coalesce(
      nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
      case when new.is_anonymous then 'Guest' else split_part(coalesce(new.email, ''), '@', 1) end
    ), 80),
    new.email,
    left(nullif(trim(new.raw_user_meta_data ->> 'phone'), ''), 15)
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ─────────────────────────── products ───────────────────────────
create table public.products (
  id           text primary key,
  name         text not null,
  category     text not null check (category in ('cookies', 'cakes')),
  price        integer not null check (price >= 0),          -- ₹; cakes: price of 0.5 kg
  sizes        jsonb,                                         -- [{label, priceDelta}]
  flavours     text[],
  description  text not null default '',
  rating       numeric(2, 1) not null default 0,
  tags         text[] not null default '{}',
  in_stock     boolean not null default true,
  updated_at   timestamptz not null default now()
);

alter table public.products enable row level security;

create policy "products: anyone reads" on public.products
  for select to anon, authenticated using (true);

revoke insert, update, delete on public.products from anon, authenticated;

-- ─────────────────────────── coupons ───────────────────────────
create table public.coupons (
  code    text primary key,
  label   text not null,
  kind    text not null check (kind in ('percent', 'free_delivery')),
  value   integer check (value between 1 and 100),          -- percent off, for kind = 'percent'
  active  boolean not null default true
);

alter table public.coupons enable row level security;
-- No policies: the browser can't read or change coupons.
revoke all on public.coupons from anon, authenticated;

-- ─────────────────────────── orders ───────────────────────────
create table public.orders (
  id                  text primary key,                     -- e.g. CC-2026-482913
  user_id             uuid not null references auth.users (id) on delete cascade,
  items               jsonb not null,                       -- [{productId, name, category, unitPrice, quantity, size, flavour, message, lineTotal}]
  address             jsonb not null,                       -- snapshot: {fullName, phone, line1, line2, city, state, pincode}
  delivery_date       date not null,
  delivery_slot       text not null,
  coupon_code         text,
  subtotal            integer not null,
  discount            integer not null,
  delivery_fee        integer not null,
  tax                 integer not null,
  total               integer not null,
  currency            text not null default 'INR',
  status              text not null default 'placed'
                        check (status in ('placed', 'baking', 'out_for_delivery', 'delivered', 'cancelled')),
  status_history      jsonb not null default '[]',          -- [{status, at}]
  payment_method      text not null check (payment_method in ('card', 'upi', 'cod')),
  payment_status      text not null,                        -- cod_pending | demo_unverified (until a gateway is added)
  gateway_order_id    text,
  gateway_payment_id  text,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create index orders_user_created_idx on public.orders (user_id, created_at desc);

alter table public.orders enable row level security;

create policy "orders: owner reads" on public.orders
  for select to authenticated using ((select auth.uid()) = user_id);

revoke insert, update, delete on public.orders from anon, authenticated;

-- ─────────────────────────── place_order ───────────────────────────
-- The only way an order is created. Prices every line from products, applies
-- the coupon from coupons, and computes totals here on the server:
--   total = subtotal − discount + delivery (₹49, free above ₹999 or with a
--   free-delivery coupon) + 5% GST on the discounted subtotal.
-- Mirrors src/lib/pricing.ts; keep the two in step.
create function public.place_order(
  p_items          jsonb,
  p_address        jsonb,
  p_delivery_date  date,
  p_delivery_slot  text,
  p_payment_method text,
  p_coupon_code    text default null
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid        uuid := auth.uid();
  v_today      date := (now() at time zone 'Asia/Kolkata')::date;
  v_item       jsonb;
  v_product    public.products%rowtype;
  v_size       jsonb;
  v_size_label text;
  v_flavour    text;
  v_message    text;
  v_qty        integer;
  v_unit       integer;
  v_items      jsonb := '[]'::jsonb;
  v_subtotal   integer := 0;
  v_coupon     public.coupons%rowtype;
  v_code       text := nullif(upper(trim(coalesce(p_coupon_code, ''))), '');
  v_discount   integer := 0;
  v_fee        integer;
  v_tax        integer;
  v_address    jsonb;
  v_id         text;
begin
  if v_uid is null then
    raise exception 'Please log in to place an order.';
  end if;

  -- Items
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Your cart is empty.';
  end if;
  if jsonb_array_length(p_items) > 50 then
    raise exception 'Too many items in one order.';
  end if;

  for v_item in select value from jsonb_array_elements(p_items) loop
    select * into v_product from public.products where id = v_item ->> 'productId';
    if not found then
      raise exception 'An item in your cart is no longer available.';
    end if;
    if not v_product.in_stock then
      raise exception '% is sold out.', v_product.name;
    end if;

    if jsonb_typeof(v_item -> 'quantity') <> 'number' then
      raise exception 'Quantity must be between 1 and 20.';
    end if;
    v_qty := (v_item ->> 'quantity')::numeric::integer;
    if v_qty < 1 or v_qty > 20 then
      raise exception 'Quantity must be between 1 and 20.';
    end if;

    v_unit := v_product.price;
    v_size_label := null;
    if v_product.sizes is not null and jsonb_array_length(v_product.sizes) > 0 then
      select e.value into v_size
        from jsonb_array_elements(v_product.sizes) as e (value)
       where e.value ->> 'label' = coalesce(nullif(v_item ->> 'size', ''), v_product.sizes -> 0 ->> 'label');
      if v_size is null then
        raise exception 'Choose a valid size for %.', v_product.name;
      end if;
      v_size_label := v_size ->> 'label';
      v_unit := v_unit + (v_size ->> 'priceDelta')::integer;
    end if;

    v_flavour := nullif(v_item ->> 'flavour', '');
    if v_flavour is not null and not (v_flavour = any (coalesce(v_product.flavours, '{}'))) then
      raise exception 'Choose a valid flavour for %.', v_product.name;
    end if;

    v_message := case when v_product.category = 'cakes'
                      then left(nullif(trim(v_item ->> 'message'), ''), 40) end;

    v_items := v_items || jsonb_build_array(jsonb_build_object(
      'productId', v_product.id,
      'name', v_product.name,
      'category', v_product.category,
      'unitPrice', v_unit,
      'quantity', v_qty,
      'size', v_size_label,
      'flavour', v_flavour,
      'message', v_message,
      'lineTotal', v_unit * v_qty
    ));
    v_subtotal := v_subtotal + v_unit * v_qty;
  end loop;

  -- Address
  if p_address is null or jsonb_typeof(p_address) <> 'object' then
    raise exception 'Address is required.';
  end if;
  v_address := jsonb_build_object(
    'fullName', left(trim(coalesce(p_address ->> 'fullName', '')), 80),
    'phone',    left(trim(coalesce(p_address ->> 'phone', '')), 15),
    'line1',    left(trim(coalesce(p_address ->> 'line1', '')), 120),
    'line2',    nullif(left(trim(coalesce(p_address ->> 'line2', '')), 120), ''),
    'city',     left(trim(coalesce(p_address ->> 'city', '')), 60),
    'state',    left(trim(coalesce(p_address ->> 'state', '')), 60),
    'pincode',  trim(coalesce(p_address ->> 'pincode', ''))
  );
  if v_address ->> 'fullName' = '' or v_address ->> 'line1' = '' or v_address ->> 'city' = ''
     or v_address ->> 'state' = '' then
    raise exception 'Please fill in the delivery address.';
  end if;
  if v_address ->> 'pincode' !~ '^\d{6}$' then
    raise exception 'Pincode must be 6 digits.';
  end if;
  if v_address ->> 'phone' !~ '^\+?\d[\d\s-]{8,13}$' then
    raise exception 'Phone number is invalid.';
  end if;

  -- Delivery
  if p_delivery_date is null or p_delivery_date < v_today or p_delivery_date > v_today + 6 then
    raise exception 'Delivery date must be within the next 7 days.';
  end if;
  if p_delivery_slot is null
     or p_delivery_slot not in ('10 AM – 12 PM', '12 PM – 3 PM', '3 PM – 6 PM', '6 PM – 9 PM') then
    raise exception 'Choose a delivery slot.';
  end if;

  -- Payment method
  if p_payment_method is null or p_payment_method not in ('card', 'upi', 'cod') then
    raise exception 'Choose a payment method.';
  end if;

  -- Coupon
  if v_code is not null then
    select * into v_coupon from public.coupons where code = v_code and active;
    if not found then
      raise exception 'Coupon % is not valid.', v_code;
    end if;
    if v_coupon.kind = 'percent' then
      v_discount := round(v_subtotal * v_coupon.value / 100.0);
    end if;
  end if;

  v_fee := case
             when v_subtotal > 999 or v_coupon.kind = 'free_delivery' then 0
             else 49
           end;
  v_tax := round((v_subtotal - v_discount) * 0.05);

  -- Insert with a fresh id; retry on the (rare) clash.
  for attempt in 1..5 loop
    v_id := 'CC-' || extract(year from now())::integer || '-' || (100000 + floor(random() * 900000))::integer;
    insert into public.orders (
      id, user_id, items, address, delivery_date, delivery_slot, coupon_code,
      subtotal, discount, delivery_fee, tax, total,
      status, status_history, payment_method, payment_status
    ) values (
      v_id, v_uid, v_items, v_address, p_delivery_date, p_delivery_slot,
      case when v_code is not null then v_code end,
      v_subtotal, v_discount, v_fee, v_tax, v_subtotal - v_discount + v_fee + v_tax,
      'placed', jsonb_build_array(jsonb_build_object('status', 'placed', 'at', now())),
      p_payment_method,
      case when p_payment_method = 'cod' then 'cod_pending' else 'demo_unverified' end
    )
    on conflict (id) do nothing;
    if found then
      return v_id;
    end if;
  end loop;

  raise exception 'Could not create the order. Please try again.';
end;
$$;

-- Only signed-in users (including guests) may call it.
revoke execute on function public.place_order(jsonb, jsonb, date, text, text, text) from public, anon;
grant execute on function public.place_order(jsonb, jsonb, date, text, text, text) to authenticated;

-- ─────────────────────────── table access ───────────────────────────
-- Newer Supabase projects don't grant the API roles access to new tables
-- automatically, so grant exactly what the app needs. RLS above still
-- decides which rows each user sees.
grant usage on schema public to anon, authenticated;
grant select on public.products to anon, authenticated;
grant select on public.profiles to authenticated;
grant update (name, phone) on public.profiles to authenticated;
grant select on public.orders to authenticated;
