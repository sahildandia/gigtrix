-- =============================================================================
-- GIGTRIX Dashboard & Portal — Complete Supabase Schema
-- Run this SQL in your Supabase project's SQL Editor.
-- Safe to re-run (uses IF NOT EXISTS / DROP POLICY IF EXISTS).
-- =============================================================================

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. PROFILES (extends auth.users)
-- -----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  full_name text not null default '',
  role text not null default 'student' check (role in ('student', 'ambassador', 'admin')),
  college text not null default '',
  year text not null default '',
  whatsapp text not null default '',
  avatar_url text not null default '',
  referral_code text unique,
  referred_by text,
  points integer not null default 0,
  skills text[] not null default '{}',
  projects jsonb not null default '[]'::jsonb,
  badges text[] not null default '{}',
  bio text not null default '',
  linkedin_url text not null default '',
  github_url text not null default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_role on public.profiles (role);
create index if not exists idx_profiles_college on public.profiles (college);
create index if not exists idx_profiles_points on public.profiles (points desc);
create index if not exists idx_profiles_referral_code on public.profiles (referral_code);

-- Helper: check if current authenticated user is an admin using profiles table
-- Placed in a non-exposed private schema to follow Supabase security best practices
create schema if not exists private;

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin'
      and is_active = true
  );
$$;

revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to authenticated;

-- Auto-create profile on auth signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_role text;
  v_code text;
begin
  -- Never trust user_metadata for admin role; only allow student/ambassador on self-signup
  v_role := case
    when new.raw_user_meta_data->>'role' = 'ambassador' then 'student'
    else 'student'
  end;

  v_code := 'GT-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  insert into public.profiles (id, email, full_name, role, college, year, referred_by, referral_code)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'full_name', split_part(coalesce(new.email, 'user'), '@', 1)),
    v_role,
    coalesce(new.raw_user_meta_data->>'college', ''),
    coalesce(new.raw_user_meta_data->>'year', ''),
    nullif(trim(coalesce(new.raw_user_meta_data->>'referred_by', '')), ''),
    v_code
  )
  on conflict (id) do nothing;

  -- If user signed up with a referral code, create a pending referral record
  if nullif(trim(coalesce(new.raw_user_meta_data->>'referred_by', '')), '') is not null then
    insert into public.referrals (ambassador_id, referral_code, referred_name, referred_email, college, status)
    select p.id, p.referral_code,
           coalesce(new.raw_user_meta_data->>'full_name', split_part(coalesce(new.email, ''), '@', 1)),
           coalesce(new.email, ''),
           coalesce(new.raw_user_meta_data->>'college', ''),
           'pending'
    from public.profiles p
    where upper(p.referral_code) = upper(trim(new.raw_user_meta_data->>'referred_by'))
    limit 1;
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- -----------------------------------------------------------------------------
-- 2. AMBASSADOR APPLICATIONS
-- -----------------------------------------------------------------------------
create table if not exists public.ambassador_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete set null,
  full_name text not null,
  email text not null,
  college text not null,
  year text not null,
  linkedin_url text not null default '',
  portfolio_url text not null default '',
  resume_url text not null default '',
  clubs text not null default '',
  events_led text not null default '',
  motivation text not null default '',
  unstop_referral_id text not null default '',
  task1_proof_url text not null default '',
  community_invite_url text not null default '',
  event_post_url text not null default '',
  task2_proof_url text not null default '',
  task3_proof_url text not null default '',
  task4_proof_url text not null default '',
  task5_proof_url text not null default '',
  onboarding_submitted_at timestamptz,
  onboarding_deadline_at timestamptz not null default (now() + interval '5 days'),
  rejection_reason text not null default '',
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  reviewed_by uuid references public.profiles (id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_applications_status on public.ambassador_applications (status);
create index if not exists idx_applications_user_id on public.ambassador_applications (user_id);

-- -----------------------------------------------------------------------------
-- 3. REFERRALS
-- -----------------------------------------------------------------------------
create table if not exists public.referrals (
  id uuid primary key default gen_random_uuid(),
  ambassador_id uuid not null references public.profiles (id) on delete cascade,
  referral_code text not null,
  referred_name text not null,
  referred_email text not null,
  college text not null default '',
  status text not null default 'pending' check (status in ('pending', 'verified', 'rejected', 'flagged')),
  flag_reason text not null default '',
  points_awarded integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_referrals_ambassador_id on public.referrals (ambassador_id);
create index if not exists idx_referrals_email on public.referrals (lower(referred_email));
create index if not exists idx_referrals_status on public.referrals (status);

-- -----------------------------------------------------------------------------
-- 4. TASKS (weekly tasks created by admins)
-- -----------------------------------------------------------------------------
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  week_label text not null default 'Week 1',
  points integer not null default 20 check (points >= 0),
  deadline date,
  is_active boolean not null default true,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 5. SUBMISSIONS (ambassador task proofs)
-- -----------------------------------------------------------------------------
create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks (id) on delete cascade,
  ambassador_id uuid not null references public.profiles (id) on delete cascade,
  proof_url text not null default '',
  proof_note text not null default '',
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  admin_note text not null default '',
  points_awarded integer not null default 0,
  reviewed_by uuid references public.profiles (id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_submissions_ambassador_id on public.submissions (ambassador_id);
create index if not exists idx_submissions_task_id on public.submissions (task_id);
create index if not exists idx_submissions_status on public.submissions (status);

-- -----------------------------------------------------------------------------
-- 6. OPPORTUNITIES (internships, hackathons, scholarships, workshops, events)
-- -----------------------------------------------------------------------------
create table if not exists public.opportunities (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  organization text not null,
  category text not null check (category in ('internship', 'hackathon', 'scholarship', 'workshop', 'event')),
  mode text not null default 'Online',
  stipend_or_prize text not null default '',
  deadline date,
  apply_url text not null,
  banner_url text not null default '',
  description text not null default '',
  tags text[] not null default '{}',
  is_featured boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_opportunities_category on public.opportunities (category);

-- -----------------------------------------------------------------------------
-- 7. SAVED OPPORTUNITIES
-- -----------------------------------------------------------------------------
create table if not exists public.saved_opportunities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  opportunity_id uuid not null references public.opportunities (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, opportunity_id)
);

-- -----------------------------------------------------------------------------
-- 8. ANNOUNCEMENTS
-- -----------------------------------------------------------------------------
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  audience text not null default 'all' check (audience in ('all', 'ambassadors', 'students')),
  priority text not null default 'normal' check (priority in ('normal', 'important')),
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 9. CERTIFICATES
-- -----------------------------------------------------------------------------
create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  certificate_code text not null unique,
  user_id uuid references public.profiles (id) on delete cascade,
  recipient_name text not null,
  title text not null,
  category text not null default 'Ambassador',
  issue_date date not null default current_date,
  issued_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_certificates_user_id on public.certificates (user_id);

-- -----------------------------------------------------------------------------
-- 10. REWARDS
-- -----------------------------------------------------------------------------
create table if not exists public.rewards (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  points_required integer not null check (points_required >= 0),
  icon text not null default 'gift',
  rules text not null default '',
  sort_order integer not null default 0
);

-- =============================================================================
-- ROW LEVEL SECURITY (RLS) — Enabled on EVERY public table
-- =============================================================================
alter table public.profiles enable row level security;
alter table public.ambassador_applications enable row level security;
alter table public.referrals enable row level security;
alter table public.tasks enable row level security;
alter table public.submissions enable row level security;
alter table public.opportunities enable row level security;
alter table public.saved_opportunities enable row level security;
alter table public.announcements enable row level security;
alter table public.certificates enable row level security;
alter table public.rewards enable row level security;

-- Grant explicit access to anon / authenticated
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant select on public.opportunities, public.rewards, public.tasks, public.announcements to anon;
grant insert on public.ambassador_applications to anon;

-- PROFILES
drop policy if exists "profiles_select_authenticated" on public.profiles;
create policy "profiles_select_authenticated" on public.profiles
  for select to authenticated
  using (true);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id or (select private.is_admin()))
  with check ((select auth.uid()) = id or (select private.is_admin()));

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert to authenticated
  with check ((select auth.uid()) = id or (select private.is_admin()));

-- AMBASSADOR APPLICATIONS
drop policy if exists "applications_select" on public.ambassador_applications;
create policy "applications_select" on public.ambassador_applications
  for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()));

drop policy if exists "applications_insert_any" on public.ambassador_applications;
create policy "applications_insert_any" on public.ambassador_applications
  for insert to anon, authenticated
  with check (true);

drop policy if exists "applications_admin_update" on public.ambassador_applications;
create policy "applications_admin_update" on public.ambassador_applications
  for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "applications_admin_delete" on public.ambassador_applications;
create policy "applications_admin_delete" on public.ambassador_applications
  for delete to authenticated
  using ((select private.is_admin()));

-- REFERRALS
drop policy if exists "referrals_select" on public.referrals;
create policy "referrals_select" on public.referrals
  for select to authenticated
  using (ambassador_id = (select auth.uid()) or (select private.is_admin()));

drop policy if exists "referrals_insert" on public.referrals;
create policy "referrals_insert" on public.referrals
  for insert to authenticated
  with check (ambassador_id = (select auth.uid()) or (select private.is_admin()));

drop policy if exists "referrals_admin_update" on public.referrals;
create policy "referrals_admin_update" on public.referrals
  for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "referrals_admin_delete" on public.referrals;
create policy "referrals_admin_delete" on public.referrals
  for delete to authenticated
  using ((select private.is_admin()));

-- TASKS
drop policy if exists "tasks_select_all" on public.tasks;
create policy "tasks_select_all" on public.tasks
  for select to anon, authenticated
  using (true);

drop policy if exists "tasks_admin_write" on public.tasks;
create policy "tasks_admin_write" on public.tasks
  for insert to authenticated
  with check ((select private.is_admin()));

drop policy if exists "tasks_admin_update" on public.tasks;
create policy "tasks_admin_update" on public.tasks
  for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "tasks_admin_delete" on public.tasks;
create policy "tasks_admin_delete" on public.tasks
  for delete to authenticated
  using ((select private.is_admin()));

-- SUBMISSIONS
drop policy if exists "submissions_select" on public.submissions;
create policy "submissions_select" on public.submissions
  for select to authenticated
  using (ambassador_id = (select auth.uid()) or (select private.is_admin()));

drop policy if exists "submissions_insert_own" on public.submissions;
create policy "submissions_insert_own" on public.submissions
  for insert to authenticated
  with check (ambassador_id = (select auth.uid()));

drop policy if exists "submissions_admin_update" on public.submissions;
create policy "submissions_admin_update" on public.submissions
  for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- OPPORTUNITIES
drop policy if exists "opportunities_select_all" on public.opportunities;
create policy "opportunities_select_all" on public.opportunities
  for select to anon, authenticated
  using (true);

drop policy if exists "opportunities_admin_insert" on public.opportunities;
create policy "opportunities_admin_insert" on public.opportunities
  for insert to authenticated
  with check ((select private.is_admin()));

drop policy if exists "opportunities_admin_update" on public.opportunities;
create policy "opportunities_admin_update" on public.opportunities
  for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "opportunities_admin_delete" on public.opportunities;
create policy "opportunities_admin_delete" on public.opportunities
  for delete to authenticated
  using ((select private.is_admin()));

-- SAVED OPPORTUNITIES
drop policy if exists "saved_opps_own" on public.saved_opportunities;
create policy "saved_opps_own" on public.saved_opportunities
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- ANNOUNCEMENTS
drop policy if exists "announcements_select_all" on public.announcements;
create policy "announcements_select_all" on public.announcements
  for select to anon, authenticated
  using (true);

drop policy if exists "announcements_admin_insert" on public.announcements;
create policy "announcements_admin_insert" on public.announcements
  for insert to authenticated
  with check ((select private.is_admin()));

drop policy if exists "announcements_admin_delete" on public.announcements;
create policy "announcements_admin_delete" on public.announcements
  for delete to authenticated
  using ((select private.is_admin()));

-- CERTIFICATES
drop policy if exists "certificates_select" on public.certificates;
create policy "certificates_select" on public.certificates
  for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()));

drop policy if exists "certificates_admin_insert" on public.certificates;
create policy "certificates_admin_insert" on public.certificates
  for insert to authenticated
  with check ((select private.is_admin()));

drop policy if exists "certificates_admin_delete" on public.certificates;
create policy "certificates_admin_delete" on public.certificates
  for delete to authenticated
  using ((select private.is_admin()));

-- REWARDS
drop policy if exists "rewards_select_all" on public.rewards;
create policy "rewards_select_all" on public.rewards
  for select to anon, authenticated
  using (true);

drop policy if exists "rewards_admin_all" on public.rewards;
create policy "rewards_admin_all" on public.rewards
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- =============================================================================
-- STORAGE BUCKETS (proofs + avatars)
-- =============================================================================
insert into storage.buckets (id, name, public)
values ('proofs', 'proofs', true), ('avatars', 'avatars', true)
on conflict (id) do nothing;

drop policy if exists "proofs_select_auth" on storage.objects;
create policy "proofs_select_auth" on storage.objects
  for select to public using (bucket_id in ('proofs', 'avatars'));

drop policy if exists "proofs_insert_auth" on storage.objects;
create policy "proofs_insert_auth" on storage.objects
  for insert to authenticated
  with check (bucket_id in ('proofs', 'avatars'));

drop policy if exists "proofs_update_auth" on storage.objects;
create policy "proofs_update_auth" on storage.objects
  for update to authenticated
  using (bucket_id in ('proofs', 'avatars'))
  with check (bucket_id in ('proofs', 'avatars'));

-- =============================================================================
-- SEED DATA (Starter Rewards, Tasks, Opportunities, Announcements)
-- =============================================================================
insert into public.rewards (title, description, points_required, icon, rules, sort_order) values
  ('Bronze Contributor Badge', 'Official digital badge & Discord/WhatsApp spotlight', 100, 'award', 'Reach 100 verified points through tasks or referrals.', 1),
  ('Official Ambassador Certificate', 'Verified GigTrix Campus Ambassador Certificate', 250, 'fileBadge', 'Maintain active status and complete at least 3 verified tasks.', 2),
  ('GigTrix Swag Kit', 'Exclusive T-shirt, stickers, and laptop sleeve', 500, 'gift', 'Verified referrals must use unique student emails. No duplicate entries.', 3),
  ('Letter of Recommendation (LOR)', 'Signed LOR from the GigTrix core leadership team', 800, 'fileText', 'Top-performing ambassadors with 800+ points and zero flagged referrals.', 4),
  ('VIP Event Pass & Mentorship', '1:1 mentorship session + priority pass to flagship hackathons', 1200, 'trophy', 'Sustained campus leadership across the full cohort.', 5)
on conflict do nothing;

insert into public.tasks (title, description, week_label, points, deadline) values
  ('Share the GigTrix Campus Drive Poster', 'Post the official GigTrix poster on your LinkedIn or college WhatsApp group and submit the screenshot/link.', 'Week 1', 30, current_date + 7),
  ('Onboard 5 New Students', 'Share your unique referral link with 5 peers from your college to join GigTrix.', 'Week 1', 50, current_date + 10),
  ('Host a 20-Min Tech Meetup', 'Run an informal intro session about hackathons & open source on your campus and upload a group photo.', 'Week 2', 100, current_date + 14)
on conflict do nothing;

insert into public.opportunities (title, organization, category, mode, stipend_or_prize, deadline, apply_url, description, tags, is_featured) values
  ('Frontend Engineering Intern', 'Razorpay', 'internship', 'Hybrid · Bengaluru', '₹35,000 / mo', current_date + 20, 'https://razorpay.com/jobs/', 'Work on modern React & TypeScript merchant dashboards with senior engineers.', array['React', 'TypeScript', 'UI'], true),
  ('Smart India Buildathon 2027', 'GigTrix × DevFolio', 'hackathon', 'Online + Finals', '₹5,00,000 Pool', current_date + 28, 'https://devfolio.co', '48-hour national student hackathon focused on AI agents, climate tech, and developer tools.', array['AI', 'Web', 'Hackathon'], true),
  ('Women in Tech Merit Scholarship', 'Google Scholars', 'scholarship', 'Remote', '$1,000 Grant', current_date + 35, 'https://buildyourfuture.withgoogle.com/scholarships', 'Annual scholarship supporting undergraduate women pursuing computer science and engineering.', array['Scholarship', 'CS'], false),
  ('Hands-on Next.js & Supabase Workshop', 'GigTrix Labs', 'workshop', 'Online Live', 'Free + Cert', current_date + 6, 'https://chat.whatsapp.com/FmSP2AKi1gQ1Too0IzEwxd', 'Build and deploy a full-stack SaaS dashboard with Auth, Postgres RLS, and Storage in 2 hours.', array['Next.js', 'Supabase'], true),
  ('Founders & Builders Summit', 'GigTrix Community', 'event', 'In-Person · Delhi NCR', 'Free Entry', current_date + 18, 'https://lu.ma', 'Connect with student founders, YC alumni, and top campus ambassadors across 20+ colleges.', array['Networking', 'Startup'], false)
on conflict do nothing;

insert into public.announcements (title, body, audience, priority) values
  ('Welcome to the 2027–28 GigTrix Dashboard!', 'All Campus Ambassadors can now track verified referrals, submit weekly task proofs, and download official certificates directly from this portal.', 'all', 'important'),
  ('Week 1 Task Deadline Extended', 'You now have 3 extra days to upload proof for the Campus Drive Poster task. Make sure your screenshot shows timestamps clearly.', 'ambassadors', 'normal'),
  ('New Internships & Buildathon Added', 'Check out the Opportunities tab to bookmark and apply to the latest Razorpay internship and the ₹5L Smart India Buildathon.', 'students', 'normal')
on conflict do nothing;
