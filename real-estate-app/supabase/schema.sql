-- ============================================================
-- EstateHub — Supabase Schema
-- Run this in your Supabase SQL Editor
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ============================================================
-- TABLES
-- ============================================================

-- Profiles (extends auth.users)
create table if not exists public.profiles (
  id            uuid references auth.users on delete cascade primary key,
  full_name     text,
  email         text,
  phone         text,
  bio           text,
  avatar_url    text,
  role          text default 'agent' check (role in ('admin', 'agent')),
  is_visible_on_team_page boolean default true,
  created_at    timestamptz default now() not null
);

-- Listings
create table if not exists public.listings (
  id                uuid primary key default gen_random_uuid(),
  title             text not null,
  description       text,
  price             numeric not null,
  address           text,
  city              text,
  state             text,
  bedrooms          integer default 0,
  bathrooms         integer default 0,
  size_sqft         numeric default 0,
  property_type     text check (property_type in ('house', 'apartment', 'land', 'commercial')),
  listing_type      text check (listing_type in ('sale', 'rent')),
  status            text default 'available' check (status in ('available', 'sold', 'rented')),
  images            text[] default array[]::text[],
  features          text[] default array[]::text[],
  assigned_agent_id uuid references public.profiles(id) on delete set null,
  created_by        uuid references public.profiles(id) on delete set null,
  created_at        timestamptz default now() not null,
  updated_at        timestamptz default now() not null
);

-- Contact submissions
create table if not exists public.contact_submissions (
  id         uuid primary key default gen_random_uuid(),
  full_name  text not null,
  email      text not null,
  phone      text,
  subject    text,
  message    text not null,
  listing_id uuid references public.listings(id) on delete set null,
  source     text default 'contact' check (source in ('contact', 'lead')),
  is_read    boolean default false,
  created_at timestamptz default now() not null
);

-- Migration (run if table already exists):
-- alter table public.contact_submissions
--   add column if not exists source text default 'contact' check (source in ('contact', 'lead'));

-- ============================================================
-- UPDATED_AT TRIGGER
-- ============================================================

create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger listings_updated_at
  before update on public.listings
  for each row execute procedure public.handle_updated_at();

-- ============================================================
-- AUTO-CREATE PROFILE ON SIGNUP
-- ============================================================

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

alter table public.profiles           enable row level security;
alter table public.listings           enable row level security;
alter table public.contact_submissions enable row level security;

-- ---- PROFILES ----

create policy "Public profiles viewable by everyone"
  on public.profiles for select using (true);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Admins can manage all profiles"
  on public.profiles for all
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- ---- LISTINGS ----

create policy "Listings viewable by everyone"
  on public.listings for select using (true);

create policy "Authenticated users can create listings"
  on public.listings for insert
  with check (auth.uid() is not null);

create policy "Owners and agents can update listings"
  on public.listings for update
  using (
    created_by = auth.uid()
    or assigned_agent_id = auth.uid()
    or exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

create policy "Admins can delete listings"
  on public.listings for delete
  using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- ---- CONTACT SUBMISSIONS ----

create policy "Anyone can submit contact forms"
  on public.contact_submissions for insert
  with check (true);

create policy "Admins can read contact submissions"
  on public.contact_submissions for select
  using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

create policy "Admins can update contact submissions"
  on public.contact_submissions for update
  using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

create policy "Admins can delete contact submissions"
  on public.contact_submissions for delete
  using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- ============================================================
-- STORAGE BUCKETS
-- ============================================================

insert into storage.buckets (id, name, public)
  values ('listing-images', 'listing-images', true)
  on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
  values ('avatars', 'avatars', true)
  on conflict (id) do nothing;

-- Storage policies — listing-images
create policy "Listing images publicly readable"
  on storage.objects for select
  using (bucket_id = 'listing-images');

create policy "Authenticated users can upload listing images"
  on storage.objects for insert
  with check (bucket_id = 'listing-images' and auth.uid() is not null);

create policy "Authenticated users can delete listing images"
  on storage.objects for delete
  using (bucket_id = 'listing-images' and auth.uid() is not null);

-- Storage policies — avatars
create policy "Avatars publicly readable"
  on storage.objects for select
  using (bucket_id = 'avatars');

create policy "Authenticated users can upload avatars"
  on storage.objects for insert
  with check (bucket_id = 'avatars' and auth.uid() is not null);

create policy "Authenticated users can update avatars"
  on storage.objects for update
  using (bucket_id = 'avatars' and auth.uid() is not null);
