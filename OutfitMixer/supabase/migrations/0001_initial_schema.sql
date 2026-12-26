-- OutfitMixer initial schema. Run in Supabase SQL Editor or with Supabase CLI.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  preferences jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.clothing_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  item_name text not null,
  primary_category text not null check (primary_category in ('Tops','Bottoms','Dresses','Shoes','Bags','Accessories','Outerwear')),
  clothing_type text not null default '',
  main_colour text not null default '',
  secondary_colours text[] not null default '{}',
  pattern text not null default 'Plain',
  sleeve_type text,
  material text,
  style_tags text[] not null default '{}',
  occasion_tags text[] not null default '{}',
  season_tags text[] not null default '{}',
  original_image_path text,
  original_image_url text,
  transparent_image_path text,
  transparent_image_url text,
  thumbnail_path text,
  thumbnail_url text,
  processing_status text not null default 'pending',
  ai_confidence jsonb not null default '{}'::jsonb,
  availability_status text not null default 'Available' check (availability_status in ('Available','In laundry','Unavailable','Packed')),
  is_favourite boolean not null default false,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists clothing_items_user_created_idx on public.clothing_items(user_id, created_at desc);
create index if not exists clothing_items_user_category_idx on public.clothing_items(user_id, primary_category);
create index if not exists clothing_items_user_colour_idx on public.clothing_items(user_id, main_colour);

create table if not exists public.outfits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  aesthetic text not null default 'Personal mix',
  colour_palette text[] not null default '{}',
  occasion text not null default 'Everyday',
  season text not null default 'All-season',
  description text not null default '',
  is_favourite boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.outfit_items (
  id uuid primary key default gen_random_uuid(),
  outfit_id uuid not null references public.outfits(id) on delete cascade,
  clothing_item_id uuid not null references public.clothing_items(id) on delete cascade,
  position integer not null default 0,
  category_role text not null default 'Other',
  unique(outfit_id, clothing_item_id)
);
create table if not exists public.planner_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan_date date not null,
  outfit_id uuid references public.outfits(id) on delete set null,
  notes text not null default '',
  created_at timestamptz not null default now(),
  unique(user_id, plan_date, outfit_id)
);
create table if not exists public.wishlist_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  image_path text,
  category text,
  colour text,
  notes text not null default '',
  estimated_price numeric,
  status text not null default 'Considering',
  created_at timestamptz not null default now()
);
create table if not exists public.image_processing_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  clothing_item_id uuid not null references public.clothing_items(id) on delete cascade,
  original_path text not null,
  background_removed_path text,
  recognition_status text not null default 'pending',
  background_removal_status text not null default 'pending',
  error_message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Every user's records are private to that authenticated user.
alter table public.profiles enable row level security;
alter table public.clothing_items enable row level security;
alter table public.outfits enable row level security;
alter table public.outfit_items enable row level security;
alter table public.planner_entries enable row level security;
alter table public.wishlist_items enable row level security;
alter table public.image_processing_jobs enable row level security;

create policy "profile owner can read" on public.profiles for select using (auth.uid() = id);
create policy "profile owner can insert" on public.profiles for insert with check (auth.uid() = id);
create policy "profile owner can update" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

create policy "items owner access" on public.clothing_items for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "outfits owner access" on public.outfits for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "planner owner access" on public.planner_entries for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "wishlist owner access" on public.wishlist_items for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "jobs owner access" on public.image_processing_jobs for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "outfit items belong to user's outfit" on public.outfit_items for all
using (exists (select 1 from public.outfits o where o.id = outfit_id and o.user_id = auth.uid()))
with check (exists (select 1 from public.outfits o where o.id = outfit_id and o.user_id = auth.uid()));

-- Private bucket: use authenticated storage access policies. The first folder segment is the user's auth UUID.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('wardrobe-images','wardrobe-images',false,12582912,array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

create policy "user can read own wardrobe files" on storage.objects for select
using (bucket_id = 'wardrobe-images' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "user can upload own wardrobe files" on storage.objects for insert
with check (bucket_id = 'wardrobe-images' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "user can update own wardrobe files" on storage.objects for update
using (bucket_id = 'wardrobe-images' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "user can delete own wardrobe files" on storage.objects for delete
using (bucket_id = 'wardrobe-images' and (storage.foldername(name))[1] = auth.uid()::text);
