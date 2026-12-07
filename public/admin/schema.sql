-- =====================================================
-- OmniFlare Admin Dashboard - Supabase Schema & Security
-- Run in Supabase > SQL Editor > New query > Run
-- =====================================================

-- Remove deprecated tables if they exist
drop table if exists public.clients cascade;
drop table if exists public.testimonials cascade;

-- 1) Admins table & role helpers -----------------------
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'admin' check (role in ('admin','editor')),
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;

-- Allows either admin or editor
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.admins
    where user_id = auth.uid()
      and role in ('admin', 'editor')
  );
$$;

-- Strictly allows only top-level 'admin' role (for destructive deletes)
create or replace function public.is_super_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.admins
    where user_id = auth.uid()
      and role = 'admin'
  );
$$;

-- Lock down admins table: users can only read their own row; no client writes
drop policy if exists "admin reads own row" on public.admins;
create policy "admin reads own row" on public.admins
  for select using (user_id = auth.uid());

-- 2) updated_at trigger --------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 3) Projects table ------------------------------------
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title jsonb not null default '{"en":"","fr":"","ar":""}',
  description jsonb not null default '{"en":"","fr":"","ar":""}',
  cover_url text,
  gallery text[] not null default '{}',
  tags text[] not null default '{}',
  category text not null default 'web',
  live_url text,
  repo_url text,
  featured boolean not null default false,
  status text not null default 'draft' check (status in ('draft','published','hidden')),
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists projects_updated_at on public.projects;
create trigger projects_updated_at before update on public.projects
  for each row execute function public.set_updated_at();

alter table public.projects enable row level security;

drop policy if exists "public reads published projects" on public.projects;
create policy "public reads published projects" on public.projects
  for select using (status = 'published' or public.is_admin());

drop policy if exists "admin inserts projects" on public.projects;
create policy "admin inserts projects" on public.projects
  for insert with check (public.is_admin());

drop policy if exists "admin updates projects" on public.projects;
create policy "admin updates projects" on public.projects
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin deletes projects" on public.projects;
create policy "admin deletes projects" on public.projects
  for delete using (public.is_super_admin());

-- 4) Messages table ------------------------------------
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 100),
  email text not null check (char_length(email) between 3 and 200),
  subject text check (char_length(subject) <= 200),
  message text not null check (char_length(message) between 1 and 5000),
  ip_hash text,
  status text not null default 'new' check (status in ('new','replied','archived')),
  created_at timestamptz not null default now()
);
alter table public.messages add column if not exists ip_hash text;
create index if not exists messages_email_created_idx on public.messages (lower(email), created_at desc);
create index if not exists messages_ip_created_idx on public.messages (ip_hash, created_at desc);

create or replace function public.enforce_message_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.email := lower(trim(new.email));

  -- Max 1 message per email within 24 hours
  if exists (
    select 1 from public.messages
    where lower(email) = new.email
      and created_at >= now() - interval '24 hours'
  ) then
    raise exception 'RATE_LIMIT_EMAIL: You have already sent a message. You can send a new message after 24 hours.'
      using errcode = 'P0001';
  end if;

  -- Max 3 messages per IP hash within 24 hours
  if new.ip_hash is not null and char_length(trim(new.ip_hash)) > 0 then
    if (
      select count(*) from public.messages
      where ip_hash = new.ip_hash
        and created_at >= now() - interval '24 hours'
    ) >= 3 then
      raise exception 'RATE_LIMIT_IP: You have already sent a message. You can send a new message after 24 hours.'
        using errcode = 'P0001';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists messages_rate_limit_before_insert on public.messages;
create trigger messages_rate_limit_before_insert
  before insert on public.messages
  for each row execute function public.enforce_message_rate_limit();

alter table public.messages enable row level security;

drop policy if exists "anyone sends message" on public.messages;
create policy "anyone sends message" on public.messages
  for insert with check (status = 'new');

drop policy if exists "admin reads messages" on public.messages;
create policy "admin reads messages" on public.messages
  for select using (public.is_admin());

drop policy if exists "admin updates messages" on public.messages;
create policy "admin updates messages" on public.messages
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin deletes messages" on public.messages;
create policy "admin deletes messages" on public.messages
  for delete using (public.is_super_admin());

-- 5) Storage bucket ("project-images") -----------------
insert into storage.buckets (id, name, public)
values ('project-images', 'project-images', true)
on conflict (id) do nothing;

drop policy if exists "public reads images" on storage.objects;
create policy "public reads images" on storage.objects
  for select using (bucket_id = 'project-images');

drop policy if exists "admin uploads images" on storage.objects;
create policy "admin uploads images" on storage.objects
  for insert with check (bucket_id = 'project-images' and public.is_admin());

drop policy if exists "admin updates images" on storage.objects;
create policy "admin updates images" on storage.objects
  for update using (bucket_id = 'project-images' and public.is_admin());

drop policy if exists "admin deletes images" on storage.objects;
create policy "admin deletes images" on storage.objects
  for delete using (bucket_id = 'project-images' and public.is_super_admin());
