-- StudentOne profile database
-- Run this file in Supabase Dashboard -> SQL Editor -> New query.
-- Supabase Auth remains responsible for passwords and login sessions.

create table if not exists public.student_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  education_level text not null default '',
  district text not null default '',
  study_interests text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.student_profiles enable row level security;

-- Students can read and update only their own profile.
drop policy if exists "Students can read own profile" on public.student_profiles;
create policy "Students can read own profile"
on public.student_profiles for select
to authenticated
using (auth.uid() = id);

drop policy if exists "Students can update own profile" on public.student_profiles;
create policy "Students can update own profile"
on public.student_profiles for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

-- Only an account whose role is in protected app_metadata can read all profiles.
-- Never place this role in user_metadata, because users can edit user_metadata.
drop policy if exists "StudentOne admins can read all profiles" on public.student_profiles;
create policy "StudentOne admins can read all profiles"
on public.student_profiles for select
to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Create a profile automatically when a new Auth user registers.
create or replace function public.handle_new_studentone_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.student_profiles (id, full_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_studentone_auth_user_created on auth.users;
create trigger on_studentone_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_studentone_user();

-- Keep updated_at current.
create or replace function public.set_studentone_profile_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists studentone_profile_updated_at on public.student_profiles;
create trigger studentone_profile_updated_at
before update on public.student_profiles
for each row execute procedure public.set_studentone_profile_updated_at();

grant select, update on public.student_profiles to authenticated;

-- After creating your own account, promote ONLY your own email to administrator:
-- Replace the email below with the exact email used for your StudentOne account,
-- uncomment the UPDATE, and run it in the Supabase SQL Editor.
--
-- update auth.users
-- set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb)
--   || '{"role":"admin"}'::jsonb
-- where email = 'YOUR-ADMIN-EMAIL@example.com';
--
-- Sign out and sign in again after promotion so the JWT contains the admin role.
