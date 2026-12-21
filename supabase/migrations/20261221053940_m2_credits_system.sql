-- M2: credits system (profiles.credits_balance, ledger, products, 30-credit signup bonus)

-- 0. profiles: one row per auth user. Did not exist before M2.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'user',
  email text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

do $$ begin
  create policy "Users can view own profile" on public.profiles
    for select using (id = auth.uid());
exception when duplicate_object then null; end $$;

-- 1. Balance. Users can read it but never write it: only the webhook and worker
-- (service_role) change it.
alter table public.profiles
  add column if not exists credits_balance numeric not null default 30;

-- Backfill a profile (with the 30-credit bonus) for every user who signed up before M2.
insert into public.profiles (id, email, credits_balance)
select u.id, u.email, 30 from auth.users u
on conflict (id) do nothing;

-- 2. Ledger
create table if not exists public.credit_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  amount numeric not null,
  type text not null check (type in ('purchase', 'deduction', 'signup_bonus', 'admin_grant')),
  description text,
  job_id uuid references public.jobs(id) on delete set null,
  stripe_payment_intent_id text,
  created_at timestamptz not null default now()
);

create index if not exists idx_credit_transactions_user_id
  on public.credit_transactions(user_id, created_at desc);

-- Idempotency: at most one purchase row per Stripe payment_intent.
create unique index if not exists uniq_credit_tx_payment_intent
  on public.credit_transactions(stripe_payment_intent_id)
  where stripe_payment_intent_id is not null;

alter table public.credit_transactions enable row level security;

do $$ begin
  create policy "Users can view own transactions" on public.credit_transactions
    for select using (user_id = auth.uid());
exception when duplicate_object then null; end $$;

-- 3. Products catalog (the credits-per-tier mapping lives here, not in Stripe)
create table if not exists public.credit_products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  credits numeric not null,
  price_usd numeric not null,
  stripe_price_id text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.credit_products enable row level security;

do $$ begin
  create policy "Authenticated users can view active products" on public.credit_products
    for select to authenticated using (active = true);
exception when duplicate_object then null; end $$;

insert into public.credit_products (name, credits, price_usd, stripe_price_id) values
  ('10 Credits', 10, 10.00, 'price_1Uoz3k6bMT9TcJaWNoXc2VJl'),
  ('45 Credits', 45, 30.00, 'price_1Uoz3o6bMT9TcJaWXVRTUi4I'),
  ('90 Credits', 90, 60.00, 'price_1Uoz3o6bMT9TcJaWL5a2ZQwW');

-- 4. Signup trigger: profile + 30-credit welcome bonus
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, role, credits_balance)
    values (new.id, new.email, 'user', 30)
    on conflict (id) do nothing;
  insert into public.credit_transactions (user_id, amount, type, description)
    values (new.id, 30, 'signup_bonus', 'Welcome bonus — 30 free credits');
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 5. New job statuses: insufficient_credits (worker stops before Whisper) and error.
alter table public.jobs drop constraint if exists jobs_status_check;
alter table public.jobs add constraint jobs_status_check
  check (status in ('pending', 'downloading', 'transcribe', 'done', 'error', 'insufficient_credits'));

-- 6. Backfill signup_bonus ledger rows for users created before this migration.
insert into public.credit_transactions (user_id, amount, type, description)
select u.id, 30, 'signup_bonus', 'Welcome bonus — 30 free credits (backfilled)'
from auth.users u
left join public.credit_transactions ct
  on ct.user_id = u.id and ct.type = 'signup_bonus'
where ct.id is null;

-- 7. Grants (this project does not auto-grant table privileges to the API roles).
grant select, insert, update, delete
  on public.profiles, public.credit_transactions, public.credit_products to service_role;
grant select on public.profiles, public.credit_transactions, public.credit_products to authenticated;
