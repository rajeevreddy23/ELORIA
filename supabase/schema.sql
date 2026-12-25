-- ÉLORIA schema. Run once in the Supabase SQL editor.
-- Only the server (service role) reads or writes these tables. RLS is on with no
-- policies, so the public anon key can see nothing.
create extension if not exists btree_gist;

create table users (
  id uuid primary key, email text not null unique, name text not null,
  role text not null default 'customer' check (role in ('customer','admin')),
  password_hash text not null, created_at timestamptz not null default now()
);
create table sessions (
  id text primary key, user_id uuid not null references users on delete cascade, expires_at timestamptz not null
);
create table bookings (
  id uuid primary key, ref text not null, user_id uuid references users on delete set null,
  service_id text not null, staff_id text not null, date date not null,
  start_min int not null, end_min int not null check (end_min > start_min), price int not null check (price >= 0),
  name text not null, phone text not null, email text not null, notes text not null default '',
  status text not null default 'requested' check (status in ('requested','confirmed','completed','cancelled')),
  created_at timestamptz not null default now(),
  -- The database itself refuses two overlapping appointments for one artist.
  constraint no_double_booking exclude using gist
    (staff_id with =, date with =, int4range(start_min, end_min) with &&) where (status <> 'cancelled')
);
create table orders (
  id uuid primary key, ref text not null, user_id uuid references users on delete set null,
  name text not null, phone text not null, email text not null,
  items jsonb not null, total int not null check (total >= 0),
  status text not null check (status in ('awaiting_payment','reserved','paid','collected','cancelled')),
  stripe_session text, created_at timestamptz not null default now()
);
create table enquiries (
  id uuid primary key, kind text not null check (kind in ('contact','bridal')), name text not null, email text not null,
  phone text not null, event_date date, message text not null, handled boolean not null default false,
  created_at timestamptz not null default now()
);
create table looks (
  id uuid primary key, user_id uuid not null references users on delete cascade,
  name text not null, look jsonb not null, created_at timestamptz not null default now()
);
create table inventory (id text primary key, price int not null check (price >= 0), stock int not null check (stock >= 0));

create index on sessions (user_id);
create index on bookings (user_id);
create index on orders (user_id);
create index on looks (user_id);

create function place_order(o jsonb) returns orders language plpgsql set search_path = public as $$
declare item jsonb; saved orders;
begin
  -- Locks are taken in a fixed order so two orders can't block each other.
  for item in select value from jsonb_array_elements(o->'items') order by value->>'product_id' loop
    update inventory set stock = stock - (item->>'qty')::int
      where id = item->>'product_id' and stock >= (item->>'qty')::int;
    if not found then raise exception 'SOLD_OUT:%', item->>'name'; end if;
  end loop;
  insert into orders select * from jsonb_populate_record(null::orders, o) returning * into saved;
  return saved;
end $$;

create function cancel_order(order_id uuid) returns orders language plpgsql set search_path = public as $$
declare item jsonb; saved orders;
begin
  update orders set status = 'cancelled' where id = order_id and status in ('awaiting_payment','reserved') returning * into saved;
  if not found then return null; end if;
  for item in select value from jsonb_array_elements(saved.items) order by value->>'product_id' loop
    update inventory set stock = stock + (item->>'qty')::int where id = item->>'product_id';
  end loop;
  return saved;
end $$;
revoke execute on function place_order(jsonb), cancel_order(uuid) from public;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    grant execute on function place_order(jsonb), cancel_order(uuid) to service_role;
    revoke execute on function place_order(jsonb), cancel_order(uuid) from anon, authenticated;
  end if;
end $$;

alter table users enable row level security;
alter table sessions enable row level security;
alter table bookings enable row level security;
alter table orders enable row level security;
alter table enquiries enable row level security;
alter table looks enable row level security;
alter table inventory enable row level security;

insert into inventory (id, price, stock) values
  ('velvet-lip',1150,24),('satin-lip',1050,18),('petal-blush',1350,16),('dew-serum',1850,20),('gel-lacquer',550,40),('jasmine-oil',950,22);
