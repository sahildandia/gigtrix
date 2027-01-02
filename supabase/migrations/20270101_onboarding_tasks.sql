-- =============================================================================
-- Migration: 5 Mandatory Onboarding Tasks columns + applicant self-update RLS
-- Safe to re-run (uses IF NOT EXISTS / DROP POLICY IF EXISTS).
-- Run this in Supabase Dashboard → SQL Editor.
-- =============================================================================

alter table public.ambassador_applications
  add column if not exists unstop_referral_id text not null default '',
  add column if not exists task1_proof_url text not null default '',
  add column if not exists community_invite_url text not null default '',
  add column if not exists event_post_url text not null default '',
  add column if not exists task2_proof_url text not null default '',
  add column if not exists task3_proof_url text not null default '',
  add column if not exists task4_proof_url text not null default '',
  add column if not exists task5_proof_url text not null default '',
  add column if not exists portfolio_url text not null default '',
  add column if not exists resume_url text not null default '',
  add column if not exists onboarding_submitted_at timestamptz;

-- Allow signed-in applicants to submit/update their own onboarding task proofs
drop policy if exists "applications_update_own" on public.ambassador_applications;
create policy "applications_update_own" on public.ambassador_applications
  for update to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()))
  with check (user_id = (select auth.uid()) or (select private.is_admin()));

-- Ensure `proofs` storage bucket exists
insert into storage.buckets (id, name, public)
values ('proofs', 'proofs', true)
on conflict (id) do nothing;

-- Reload PostgREST schema cache so API sees the new columns immediately
notify pgrst, 'reload schema';
