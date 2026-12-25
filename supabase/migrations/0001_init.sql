-- ÉLORIA BEAUTY LOUNGE schema. Runs unchanged on Supabase/Postgres 15+ and on the local PGlite database.
create extension if not exists btree_gist;

create table profiles (
  id uuid primary key default gen_random_uuid(),
  auth_id uuid unique,                       -- Supabase auth.users id, when Supabase Auth is configured
  email text not null unique check (email = lower(email)),
  name text not null default '',
  phone text not null default '',
  role text not null default 'customer' check (role in ('customer','staff','admin')),
  password_hash text,                        -- only used by the built-in local auth
  created_at timestamptz not null default now()
);
create table sessions (
  token_hash text primary key,
  profile_id uuid not null references profiles on delete cascade,
  expires_at timestamptz not null
);
create table services (
  id text primary key,
  category text not null check (category in ('skincare','makeup','hair','nails','grooming')),
  name text not null, summary text not null default '', description text not null default '',
  duration_min int not null check (duration_min between 10 and 600),
  price int not null check (price >= 0),
  benefits text[] not null default '{}',
  photo text not null default '', active boolean not null default true, sort int not null default 0
);
create table staff (
  id text primary key, name text not null, title text not null, discipline text not null,
  bio text not null default '', years int not null default 0, photo text not null default '',
  portfolio text[] not null default '{}', profile_id uuid unique references profiles on delete set null,
  is_sample boolean not null default false, active boolean not null default true, sort int not null default 0
);
create table staff_services (
  staff_id text references staff on delete cascade, service_id text references services on delete cascade,
  primary key (staff_id, service_id)
);
create table staff_hours (
  staff_id text references staff on delete cascade, weekday int check (weekday between 0 and 6),
  opens time not null, closes time not null, check (closes > opens), primary key (staff_id, weekday)
);
create table staff_time_off (
  id uuid primary key default gen_random_uuid(), staff_id text not null references staff on delete cascade,
  starts_at timestamptz not null, ends_at timestamptz not null, reason text not null default '', check (ends_at > starts_at)
);
create table offers (
  code text primary key check (code = upper(code)), title text not null, description text not null default '',
  percent int check (percent between 1 and 100), amount int check (amount > 0),
  applies_to text not null default 'all' check (applies_to in ('all','appointments','products')),
  min_total int not null default 0, ends_on date, max_uses int, uses int not null default 0,
  profile_id uuid references profiles on delete cascade, active boolean not null default true,
  check ((percent is null) <> (amount is null))
);
create table appointments (
  id uuid primary key default gen_random_uuid(), ref text not null unique, manage_token text not null,
  service_id text not null references services, staff_id text not null references staff,
  customer_id uuid references profiles on delete set null,
  customer_name text not null, customer_email text not null, customer_phone text not null, notes text not null default '',
  starts_at timestamptz not null, ends_at timestamptz not null, check (ends_at > starts_at),
  status text not null default 'confirmed' check (status in ('confirmed','completed','cancelled','no_show')),
  price int not null, discount int not null default 0, coupon text, reminder_sent_at timestamptz,
  created_at timestamptz not null default now(),
  -- The database itself refuses two live appointments for one expert at the same time.
  constraint no_double_booking exclude using gist (staff_id with =, tstzrange(starts_at, ends_at) with &&) where (status in ('confirmed','completed'))
);
create index on appointments (customer_id); create index on appointments (starts_at);
create table bridal_packages (
  id text primary key, name text not null, description text not null default '', price int not null check (price >= 0),
  includes text[] not null default '{}', photo text not null default '', active boolean not null default true, sort int not null default 0
);
create table bridal_options (
  id text primary key, kind text not null check (kind in ('makeup','hair','skin','extra')), name text not null,
  detail text not null default '', price int not null check (price >= 0), per_event boolean not null default false,
  active boolean not null default true, sort int not null default 0
);
create table enquiries (
  id uuid primary key default gen_random_uuid(), ref text not null unique, kind text not null check (kind in ('bridal','contact')),
  name text not null, email text not null, phone text not null default '', message text not null default '',
  event_date date, selection jsonb not null default '{}', estimate int,
  status text not null default 'new' check (status in ('new','contacted','closed')), created_at timestamptz not null default now()
);
create table products (
  id text primary key, kind text not null check (kind in ('perfume','jar','serum','lipstick','brush','palette','haircare')),
  name text not null, tagline text not null default '', description text not null default '',
  price int not null check (price >= 0), stock int not null default 0 check (stock >= 0),
  ingredients text[] not null default '{}', benefits text[] not null default '{}', colour text not null default '#d9a7a0', size text not null default '',
  active boolean not null default true, sort int not null default 0
);
create table orders (
  id uuid primary key default gen_random_uuid(), ref text not null unique, view_token text not null,
  customer_id uuid references profiles on delete set null, name text not null, email text not null, phone text not null default '',
  method text not null check (method in ('card','salon')),
  status text not null check (status in ('awaiting_payment','paid','reserved','collected','cancelled')),
  subtotal int not null, discount int not null default 0, total int not null, coupon text, stripe_session_id text unique,
  created_at timestamptz not null default now()
);
create table order_items (
  order_id uuid references orders on delete cascade, product_id text references products, name text not null,
  qty int not null check (qty > 0), unit_price int not null, primary key (order_id, product_id)
);
create table gallery (
  id uuid primary key default gen_random_uuid(), src text not null, alt text not null, caption text not null default '',
  category text not null check (category in ('bridal','party','natural','hair','nails','skincare','interiors')),
  client_permission boolean not null default false, published boolean not null default true, sort int not null default 0
);
create table reviews (
  id uuid primary key default gen_random_uuid(), appointment_id uuid not null unique references appointments on delete cascade,
  staff_id text not null references staff, service_id text not null references services, author text not null,
  rating int not null check (rating between 1 and 5), body text not null default '',
  status text not null default 'pending' check (status in ('pending','approved','hidden')), created_at timestamptz not null default now()
);
create table saved_looks (
  id uuid primary key default gen_random_uuid(), profile_id uuid not null references profiles on delete cascade,
  name text not null, model text not null default '', look jsonb not null, created_at timestamptz not null default now()
);
create table favourite_services (
  profile_id uuid references profiles on delete cascade, service_id text references services on delete cascade, primary key (profile_id, service_id)
);
create table loyalty_ledger (
  id uuid primary key default gen_random_uuid(), profile_id uuid not null references profiles on delete cascade,
  points int not null, reason text not null, appointment_id uuid unique references appointments on delete cascade, created_at timestamptz not null default now()
);
create table settings (key text primary key, value text not null default '');
create table rate_limits (key text primary key, hits int not null, resets_at timestamptz not null);

-- Every read and write goes through the server. Row level security with no policies keeps the public
-- Supabase API keys from reading any table directly.
do $$ declare t text; begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table %I enable row level security', t);
  end loop;
end $$;
