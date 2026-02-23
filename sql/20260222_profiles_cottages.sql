create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  is_admin boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_is_admin on public.profiles (is_admin);

create or replace function public.set_profiles_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;

create trigger trg_profiles_updated_at
before update on public.profiles
for each row
execute function public.set_profiles_updated_at();

create or replace function public.handle_new_user_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''))
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created_profile on auth.users;

create trigger on_auth_user_created_profile
after insert on auth.users
for each row
execute function public.handle_new_user_profile();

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
      and p.is_admin = true
  );
$$;

grant execute on function public.is_admin() to authenticated;

alter table public.profiles enable row level security;

create policy "Users can read own profile"
on public.profiles
for select
to authenticated
using (auth.uid() = id);

create policy "Users can update own profile"
on public.profiles
for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

create table if not exists public.cottages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title_ka text not null,
  title_en text,
  description_ka text not null,
  description_en text,
  location_ka text not null,
  location_en text,
  category text not null,
  price_gel integer not null check (price_gel >= 0),
  allergens text[] not null default '{}',
  amenities text[] not null default '{}',
  image_url text not null,
  is_featured boolean not null default false,
  is_published boolean not null default true,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_cottages_category on public.cottages (category);
create index if not exists idx_cottages_published on public.cottages (is_published);
create index if not exists idx_cottages_created_at on public.cottages (created_at desc);

create or replace function public.set_cottages_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_cottages_updated_at on public.cottages;

create trigger trg_cottages_updated_at
before update on public.cottages
for each row
execute function public.set_cottages_updated_at();

alter table public.cottages enable row level security;

create policy "Public read published cottages"
on public.cottages
for select
to anon, authenticated
using (is_published = true or public.is_admin());

create policy "Admins can insert cottages"
on public.cottages
for insert
to authenticated
with check (public.is_admin());

create policy "Admins can update cottages"
on public.cottages
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "Admins can delete cottages"
on public.cottages
for delete
to authenticated
using (public.is_admin());
