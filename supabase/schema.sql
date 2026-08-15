-- ==========================================================
-- NEXORA AI V2 - BANCO SUPABASE
-- Cole este arquivo no SQL Editor do seu projeto Supabase.
-- ==========================================================

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  display_name text default '',
  plan text not null default 'free' check (plan in ('free','pro')),
  stripe_customer_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.usage_daily (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  usage_date date not null default current_date,
  chat_count integer not null default 0,
  image_count integer not null default 0,
  unique(user_id, usage_date)
);

alter table public.profiles enable row level security;
alter table public.usage_daily enable row level security;

drop policy if exists "profile own read" on public.profiles;
create policy "profile own read"
on public.profiles for select
using (auth.uid() = id);

-- Não existe policy de UPDATE para usuários comuns.
-- Isso impede que alguém altere o próprio campo plan para 'pro'.
-- Alterações de plano são feitas somente pelo servidor com SUPABASE_SECRET_KEY.

drop policy if exists "usage own read" on public.usage_daily;
create policy "usage own read"
on public.usage_daily for select
using (auth.uid() = user_id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'display_name','')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.consume_daily_quota(
  p_user_id uuid,
  p_kind text,
  p_limit integer
)
returns table(allowed boolean, used_count integer)
language plpgsql
security definer
set search_path = public
as $$
declare
  current_count integer;
begin
  insert into public.usage_daily(user_id, usage_date)
  values (p_user_id, current_date)
  on conflict (user_id, usage_date) do nothing;

  if p_kind = 'image' then
    select image_count into current_count
    from public.usage_daily
    where user_id = p_user_id and usage_date = current_date
    for update;

    if current_count >= p_limit then
      return query select false, current_count;
      return;
    end if;

    update public.usage_daily
    set image_count = image_count + 1
    where user_id = p_user_id and usage_date = current_date
    returning image_count into current_count;
  else
    select chat_count into current_count
    from public.usage_daily
    where user_id = p_user_id and usage_date = current_date
    for update;

    if current_count >= p_limit then
      return query select false, current_count;
      return;
    end if;

    update public.usage_daily
    set chat_count = chat_count + 1
    where user_id = p_user_id and usage_date = current_date
    returning chat_count into current_count;
  end if;

  return query select true, current_count;
end;
$$;

revoke all on function public.consume_daily_quota(uuid,text,integer) from public;
revoke all on function public.consume_daily_quota(uuid,text,integer) from anon;
revoke all on function public.consume_daily_quota(uuid,text,integer) from authenticated;
