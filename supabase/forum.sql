-- StudentOne community forum schema
-- Run in Supabase SQL Editor after the StudentOne project has been created.
create table if not exists public.forum_posts (
 id uuid primary key default gen_random_uuid(),
 author_id uuid not null references auth.users(id) on delete cascade,
 title text not null check (char_length(title) between 3 and 140),
 body text not null check (char_length(body) between 5 and 3000),
 category text not null check (category in ('Exam Doubts','Study Tips','Form Help','Coaching Reviews')),
 status text not null default 'pending' check (status in ('pending','approved','rejected')),
 created_at timestamptz not null default now()
);
create table if not exists public.forum_votes (
 post_id uuid not null references public.forum_posts(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 created_at timestamptz not null default now(),
 primary key(post_id,user_id)
);
alter table public.forum_posts enable row level security;
alter table public.forum_votes enable row level security;
drop policy if exists "Anyone can read approved posts" on public.forum_posts;
create policy "Anyone can read approved posts" on public.forum_posts for select to anon, authenticated using (status='approved' or auth.uid()=author_id or (auth.jwt()->'app_metadata'->>'role')='admin');
drop policy if exists "Signed-in students can submit posts" on public.forum_posts;
create policy "Signed-in students can submit posts" on public.forum_posts for insert to authenticated with check (auth.uid()=author_id and status='pending');
drop policy if exists "Authors and admins can moderate own posts" on public.forum_posts;
drop policy if exists "Admins moderate posts" on public.forum_posts;
create policy "Admins moderate posts" on public.forum_posts for update to authenticated using ((auth.jwt()->'app_metadata'->>'role')='admin') with check ((auth.jwt()->'app_metadata'->>'role')='admin');
drop policy if exists "Authors and admins can delete posts" on public.forum_posts;
create policy "Authors and admins can delete posts" on public.forum_posts for delete to authenticated using (auth.uid()=author_id or (auth.jwt()->'app_metadata'->>'role')='admin');
drop policy if exists "Anyone can count votes" on public.forum_votes;
create policy "Anyone can count votes" on public.forum_votes for select to anon, authenticated using (true);
drop policy if exists "Students can vote as themselves" on public.forum_votes;
create policy "Students can vote as themselves" on public.forum_votes for insert to authenticated with check (auth.uid()=user_id);
drop policy if exists "Students can remove own votes" on public.forum_votes;
create policy "Students can remove own votes" on public.forum_votes for delete to authenticated using (auth.uid()=user_id);
grant select on public.forum_posts, public.forum_votes to anon, authenticated;
grant insert, update, delete on public.forum_posts to authenticated;
grant select, insert, delete on public.forum_votes to authenticated;

-- Moderated answers / replies and their upvotes.
create table if not exists public.forum_replies (
 id uuid primary key default gen_random_uuid(),
 post_id uuid not null references public.forum_posts(id) on delete cascade,
 author_id uuid not null references auth.users(id) on delete cascade,
 body text not null check (char_length(body) between 2 and 2000),
 status text not null default 'pending' check (status in ('pending','approved','rejected')),
 created_at timestamptz not null default now()
);
create table if not exists public.forum_reply_votes (
 reply_id uuid not null references public.forum_replies(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 created_at timestamptz not null default now(),
 primary key(reply_id,user_id)
);
alter table public.forum_replies enable row level security;
alter table public.forum_reply_votes enable row level security;
drop policy if exists "Read approved replies" on public.forum_replies;
create policy "Read approved replies" on public.forum_replies for select to anon, authenticated using (status='approved' or auth.uid()=author_id or (auth.jwt()->'app_metadata'->>'role')='admin');
drop policy if exists "Submit replies" on public.forum_replies;
create policy "Submit replies" on public.forum_replies for insert to authenticated with check (auth.uid()=author_id and status='pending');
drop policy if exists "Moderate replies" on public.forum_replies;
create policy "Moderate replies" on public.forum_replies for update to authenticated using ((auth.jwt()->'app_metadata'->>'role')='admin') with check ((auth.jwt()->'app_metadata'->>'role')='admin');
drop policy if exists "Delete own replies or admin" on public.forum_replies;
create policy "Delete own replies or admin" on public.forum_replies for delete to authenticated using (auth.uid()=author_id or (auth.jwt()->'app_metadata'->>'role')='admin');
drop policy if exists "Count reply votes" on public.forum_reply_votes;
create policy "Count reply votes" on public.forum_reply_votes for select to anon, authenticated using (true);
drop policy if exists "Vote on replies" on public.forum_reply_votes;
create policy "Vote on replies" on public.forum_reply_votes for insert to authenticated with check (auth.uid()=user_id);
drop policy if exists "Remove own reply votes" on public.forum_reply_votes;
create policy "Remove own reply votes" on public.forum_reply_votes for delete to authenticated using (auth.uid()=user_id);
grant select on public.forum_replies, public.forum_reply_votes to anon, authenticated;
grant insert, update, delete on public.forum_replies to authenticated;
grant select, insert, delete on public.forum_reply_votes to authenticated;
