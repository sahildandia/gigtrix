-- =============================================================================
-- Migration: 5-Day Onboarding Deadline + Auto-Rejection on Expiry
-- Safe to re-run (uses IF NOT EXISTS / CREATE OR REPLACE).
-- =============================================================================

alter table public.ambassador_applications
  add column if not exists onboarding_deadline_at timestamptz not null default (now() + interval '5 days'),
  add column if not exists rejection_reason text not null default '';

update public.ambassador_applications
set onboarding_deadline_at = created_at + interval '5 days'
where onboarding_deadline_at is null;

create or replace function public.expire_overdue_ambassador_applications()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count integer;
begin
  update public.ambassador_applications
  set
    status = 'rejected',
    rejection_reason = 'Automatically rejected: 5-day onboarding task deadline expired.',
    reviewed_at = now()
  where status = 'pending'
    and onboarding_submitted_at is null
    and coalesce(onboarding_deadline_at, created_at + interval '5 days') < now();

  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

revoke all on function public.expire_overdue_ambassador_applications() from public;
grant execute on function public.expire_overdue_ambassador_applications() to anon, authenticated;

notify pgrst, 'reload schema';
