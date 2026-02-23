create extension if not exists pgcrypto;

do $$
begin
  if not exists (select 1 from pg_type where typname = 'vip_tier') then
    create type public.vip_tier as enum ('free', 'vip', 'vip_plus', 'premium');
  end if;
end$$;

do $$
begin
  if not exists (select 1 from pg_type where typname = 'listing_tier') then
    create type public.listing_tier as enum ('normal', 'vip', 'vip_plus', 'premium');
  end if;
end$$;

do $$
begin
  if not exists (select 1 from pg_type where typname = 'listing_status') then
    create type public.listing_status as enum ('active', 'archived');
  end if;
end$$;

do $$
begin
  if not exists (select 1 from pg_type where typname = 'payment_type') then
    create type public.payment_type as enum ('vip_upgrade', 'listing_tag');
  end if;
end$$;

alter table public.profiles
  add column if not exists role text not null default 'user',
  add column if not exists vip_tier public.vip_tier not null default 'free',
  add column if not exists vip_expires_at timestamptz;

update public.profiles
set role = case when is_admin then 'admin' else 'user' end
where role not in ('admin', 'user');

alter table public.profiles
  drop constraint if exists profiles_role_check;

alter table public.profiles
  add constraint profiles_role_check check (role in ('user', 'admin'));

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and (
        p.role = 'admin'
        or coalesce(p.is_admin, false) = true
      )
  );
$$;

grant execute on function public.is_admin() to authenticated;

create or replace function public.current_vip_tier(user_uuid uuid)
returns public.vip_tier
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  profile_record record;
begin
  select p.vip_tier, p.vip_expires_at
  into profile_record
  from public.profiles p
  where p.id = user_uuid;

  if profile_record is null then
    return 'free';
  end if;

  if profile_record.vip_tier = 'free' then
    return 'free';
  end if;

  if profile_record.vip_expires_at is null or profile_record.vip_expires_at > now() then
    return profile_record.vip_tier;
  end if;

  return 'free';
end;
$$;

create or replace function public.listing_limit_for_user(user_uuid uuid)
returns integer
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  tier public.vip_tier;
begin
  tier := public.current_vip_tier(user_uuid);

  if tier = 'premium' then
    return 2147483647;
  elseif tier = 'vip_plus' then
    return 25;
  elseif tier = 'vip' then
    return 10;
  end if;

  return 2;
end;
$$;

create or replace function public.can_create_listing(user_uuid uuid)
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  limit_count integer;
  active_count integer;
begin
  limit_count := public.listing_limit_for_user(user_uuid);

  select count(*)
  into active_count
  from public.listings l
  where l.user_id = user_uuid
    and l.status = 'active';

  return active_count < limit_count;
end;
$$;

create or replace function public.can_user_set_listing_tier(user_uuid uuid, desired_tier public.listing_tier)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select desired_tier = 'normal';
$$;

grant execute on function public.current_vip_tier(uuid) to authenticated, anon;
grant execute on function public.listing_limit_for_user(uuid) to authenticated, anon;
grant execute on function public.can_create_listing(uuid) to authenticated;
grant execute on function public.can_user_set_listing_tier(uuid, public.listing_tier) to authenticated;

create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text not null check (char_length(description) >= 20),
  phone text not null,
  city text not null,
  price_per_night integer not null check (price_per_night >= 0),
  image_url text not null,
  tier public.listing_tier not null default 'normal',
  status public.listing_status not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_listings_city on public.listings (city);
create index if not exists idx_listings_user_id on public.listings (user_id);
create index if not exists idx_listings_status on public.listings (status);
create index if not exists idx_listings_priority on public.listings (tier, created_at desc);

create or replace function public.set_listings_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.enforce_listing_update_rules()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and auth.uid() = old.user_id then
    if new.tier <> old.tier then
      raise exception 'Listing tier update is not allowed';
    end if;

    if new.status <> old.status
      and new.status = 'active'
      and old.status <> 'active'
      and not public.can_create_listing(auth.uid()) then
      raise exception 'Listing limit exceeded';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_listings_updated_at on public.listings;
create trigger trg_listings_updated_at
before update on public.listings
for each row
execute function public.set_listings_updated_at();

drop trigger if exists trg_listings_update_rules on public.listings;
create trigger trg_listings_update_rules
before update on public.listings
for each row
execute function public.enforce_listing_update_rules();

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  listing_id uuid references public.listings(id) on delete set null,
  type public.payment_type not null,
  tier public.listing_tier not null,
  amount_gel integer not null check (amount_gel > 0),
  status text not null default 'pending' check (status in ('pending', 'completed', 'failed', 'cancelled')),
  stripe_session_id text not null unique,
  stripe_payment_intent_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_payments_user_id on public.payments (user_id);
create index if not exists idx_payments_listing_id on public.payments (listing_id);
create index if not exists idx_payments_created_at on public.payments (created_at desc);

create or replace function public.set_payments_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_payments_updated_at on public.payments;
create trigger trg_payments_updated_at
before update on public.payments
for each row
execute function public.set_payments_updated_at();

alter table public.listings enable row level security;
alter table public.payments enable row level security;

drop policy if exists "Public can read active listings" on public.listings;
create policy "Public can read active listings"
on public.listings
for select
to anon, authenticated
using (status = 'active' or public.is_admin());

drop policy if exists "Users can create own listings with limits" on public.listings;
create policy "Users can create own listings with limits"
on public.listings
for insert
to authenticated
with check (
  auth.uid() = user_id
  and status = 'active'
  and public.can_create_listing(auth.uid())
  and public.can_user_set_listing_tier(auth.uid(), tier)
);

drop policy if exists "Users can update own listings" on public.listings;
create policy "Users can update own listings"
on public.listings
for update
to authenticated
using (auth.uid() = user_id)
with check (
  auth.uid() = user_id
  and public.can_user_set_listing_tier(auth.uid(), tier)
);

drop policy if exists "Users can delete own listings" on public.listings;
create policy "Users can delete own listings"
on public.listings
for delete
to authenticated
using (auth.uid() = user_id);

drop policy if exists "Admins can manage listings" on public.listings;
create policy "Admins can manage listings"
on public.listings
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Users can read own payments" on public.payments;
create policy "Users can read own payments"
on public.payments
for select
to authenticated
using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Users can create own pending payments" on public.payments;
create policy "Users can create own pending payments"
on public.payments
for insert
to authenticated
with check (
  auth.uid() = user_id
  and status = 'pending'
);

drop policy if exists "Admins can manage payments" on public.payments;
create policy "Admins can manage payments"
on public.payments
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());
