-- Required for gen_random_uuid()
create extension if not exists pgcrypto;

create table if not exists public.auth_rate_limits (
  id uuid primary key default gen_random_uuid(),
  key text unique not null,
  count integer not null default 0,
  first_attempt_at timestamptz not null default now(),
  blocked_until timestamptz,
  updated_at timestamptz not null default now()
);

create index if not exists idx_auth_rate_limits_blocked_until
  on public.auth_rate_limits (blocked_until);

create index if not exists idx_auth_rate_limits_updated_at
  on public.auth_rate_limits (updated_at desc);

create or replace function public.set_auth_rate_limits_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_auth_rate_limits_updated_at on public.auth_rate_limits;

create trigger trg_auth_rate_limits_updated_at
before update on public.auth_rate_limits
for each row
execute function public.set_auth_rate_limits_updated_at();
