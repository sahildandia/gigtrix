import { isSupabaseConfigured, supabase } from './supabase'

export const ONBOARDING_DEADLINE_DAYS = 5

/**
 * Returns the Date object representing the 5-day onboarding deadline for an application.
 */
export function getOnboardingDeadline(app) {
  if (!app) return null
  if (app.onboarding_deadline_at) {
    const d = new Date(app.onboarding_deadline_at)
    if (!Number.isNaN(d.getTime())) return d
  }
  if (app.created_at) {
    const created = new Date(app.created_at)
    if (!Number.isNaN(created.getTime())) {
      return new Date(created.getTime() + ONBOARDING_DEADLINE_DAYS * 86_400_000)
    }
  }
  return null
}

/**
 * Computes remaining time and formatted label for an application's 5-day onboarding deadline.
 */
export function getDeadlineStatus(app, nowMs = Date.now()) {
  const deadline = getOnboardingDeadline(app)
  if (!deadline) {
    return {
      deadline: null,
      expired: false,
      totalMs: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      label: '',
      formattedDate: '',
    }
  }

  const totalMs = deadline.getTime() - nowMs
  const expired = totalMs <= 0
  const safeMs = Math.max(0, totalMs)
  const days = Math.floor(safeMs / 86_400_000)
  const hours = Math.floor((safeMs % 86_400_000) / 3_600_000)
  const minutes = Math.floor((safeMs % 3_600_000) / 60_000)

  let label = 'Deadline expired'
  if (!expired) {
    if (days >= 1) label = `${days}d ${hours}h left`
    else if (hours >= 1) label = `${hours}h ${minutes}m left`
    else label = `${Math.max(1, minutes)}m left`
  }

  const formattedDate = deadline.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

  return {
    deadline,
    expired,
    totalMs,
    days,
    hours,
    minutes,
    label,
    formattedDate,
  }
}

/**
 * Triggers the server-side function to auto-reject pending applications past their 5-day deadline.
 * Non-blocking: swallows errors if offline or RPC is unavailable.
 */
export async function expireOverdueApplications() {
  if (!isSupabaseConfigured || !supabase) return 0
  try {
    const { data, error } = await supabase.rpc('expire_overdue_ambassador_applications')
    if (error) return 0
    return typeof data === 'number' ? data : 0
  } catch {
    return 0
  }
}
