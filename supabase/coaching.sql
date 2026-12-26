-- StudentOne coaching directory and moderation tables.
-- Run in Supabase SQL Editor. Only verified listings are public.
create table if not exists public.coaching_institutes (
 id uuid primary key default gen_random_uuid(),
 name text not null,
 district text not null,
 locality text not null default '',
 category text not null,
 courses text[] not null default '{}',
 mode text not null default 'Offline' check (mode in ('Offline','Hybrid','Online')),
 fee_min integer,
 fee_max integer,
 batch_timings text not null default '',
 faculty_highlights text not null default '',
 rating numeric(2,1) check (rating is null or (rating between 0 and 5)),
 public_source text not null default '',
 verified boolean not null default false,
 created_at timestamptz not null default now()
);
create table if not exists public.institute_suggestions (
 id uuid primary key default gen_random_uuid(),
 submitted_by uuid not null references auth.users(id) on delete cascade,
 name text not null,
 district_locality text not null,
 courses text not null,
 fee_range text not null default '',
 public_source text not null default '',
 status text not null default 'pending' check (status in ('pending','approved','rejected')),
 created_at timestamptz not null default now()
);
alter table public.coaching_institutes enable row level security;
alter table public.institute_suggestions enable row level security;
drop policy if exists "Public can view verified institutes" on public.coaching_institutes;
create policy "Public can view verified institutes" on public.coaching_institutes for select to anon, authenticated using (verified=true or (auth.jwt()->'app_metadata'->>'role')='admin');
drop policy if exists "Admins manage institute listings" on public.coaching_institutes;
create policy "Admins manage institute listings" on public.coaching_institutes for all to authenticated using ((auth.jwt()->'app_metadata'->>'role')='admin') with check ((auth.jwt()->'app_metadata'->>'role')='admin');
drop policy if exists "Students submit institute suggestions" on public.institute_suggestions;
create policy "Students submit institute suggestions" on public.institute_suggestions for insert to authenticated with check (auth.uid()=submitted_by);
drop policy if exists "Students read own suggestions admins read all" on public.institute_suggestions;
create policy "Students read own suggestions admins read all" on public.institute_suggestions for select to authenticated using (auth.uid()=submitted_by or (auth.jwt()->'app_metadata'->>'role')='admin');
drop policy if exists "Admins moderate suggestions" on public.institute_suggestions;
create policy "Admins moderate suggestions" on public.institute_suggestions for update to authenticated using ((auth.jwt()->'app_metadata'->>'role')='admin') with check ((auth.jwt()->'app_metadata'->>'role')='admin');
grant select on public.coaching_institutes to anon, authenticated;
grant all on public.coaching_institutes to authenticated;
grant select, insert on public.institute_suggestions to authenticated;
grant update on public.institute_suggestions to authenticated;
