import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Award,
  BadgeCheck,
  Check,
  CircleAlert,
  Clock,
  Copy,
  LoaderCircle,
  Send,
  XCircle,
} from 'lucide-react'
import { ambassador } from '../../data/content'
import { isSupabaseConfigured, supabase } from '../../lib/supabase'
import { cn } from '../../lib/cn'
import { Button } from '../ui/Button'

const fieldCls =
  'w-full rounded-xl border border-white/10 bg-ink-950/70 px-3.5 py-2.5 text-sm text-white placeholder:text-ink-500 outline-none transition focus:border-electric-400 focus:ring-2 focus:ring-electric-400/20'

export function ApplyAmbassadorTab({ profile, onNotify }) {
  const [existingApp, setExistingApp] = useState(null)
  const [loading, setLoading] = useState(true)
  const [reapplying, setReapplying] = useState(false)
  const [copied, setCopied] = useState(false)

  const [form, setForm] = useState({
    full_name: profile?.full_name || '',
    email: profile?.email || '',
    whatsapp: '',
    college: profile?.college || '',
    year: profile?.year || '',
    city: '',
    linkedin_url: profile?.linkedin_url || '',
    clubs: '',
    events_led: '',
    motivation: '',
  })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')

  useEffect(() => {
    if (!profile) return
    setForm((p) => ({
      ...p,
      full_name: p.full_name || profile.full_name || '',
      email: p.email || profile.email || '',
      college: p.college || profile.college || '',
      year: p.year || profile.year || '',
      linkedin_url: p.linkedin_url || profile.linkedin_url || '',
    }))
  }, [profile])

  useEffect(() => {
    if (!profile?.id || !isSupabaseConfigured || !supabase) {
      setLoading(false)
      return
    }
    let cancelled = false
    setLoading(true)
    supabase
      .from('ambassador_applications')
      .select('id, status, college, year, created_at')
      .eq('user_id', profile.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()
      .then(({ data }) => {
        if (!cancelled) {
          setExistingApp(data || null)
          setLoading(false)
        }
      })
    return () => {
      cancelled = true
    }
  }, [profile?.id])

  const set = (k, val) => {
    setForm((p) => ({ ...p, [k]: val }))
    if (errors[k]) {
      setErrors((p) => {
        const next = { ...p }
        delete next[k]
        return next
      })
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const next = {}
    if (form.full_name.trim().length < 2) next.full_name = 'Enter your full name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = 'Enter a valid email.'
    if (form.whatsapp.trim().length < 8) next.whatsapp = 'Enter a valid phone / WhatsApp number.'
    if (form.college.trim().length < 2) next.college = 'Enter your college or university.'
    if (form.year.trim().length < 2) next.year = 'e.g. B.Tech CSE, 2nd Year'
    if (form.city.trim().length < 2) next.city = 'Enter your city.'
    if (form.motivation.trim().length < 20) next.motivation = 'Share at least 20 characters about why you want to join.'
    setErrors(next)
    if (Object.keys(next).length > 0) return

    if (!isSupabaseConfigured || !supabase) {
      setServerError('Supabase is not configured.')
      return
    }

    setSubmitting(true)
    setServerError('')

    const { data, error } = await supabase
      .from('ambassador_applications')
      .insert({
        user_id: profile.id,
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        whatsapp: form.whatsapp.trim(),
        college: form.college.trim(),
        year: form.year.trim(),
        city: form.city.trim(),
        linkedin_url: form.linkedin_url.trim() || '',
        clubs: form.clubs.trim(),
        events_led: form.events_led.trim(),
        motivation: form.motivation.trim(),
        cohort: ambassador.cohortLabel,
        status: 'pending',
      })
      .select('id, status, college, year, created_at')
      .single()

    setSubmitting(false)
    if (error) {
      setServerError(error.message || 'Could not submit application.')
      return
    }

    setExistingApp(data)
    setReapplying(false)
    onNotify?.('Ambassador application submitted! Status is now Pending.')
  }

  const copyCode = async () => {
    if (!profile?.referral_code) return
    await navigator.clipboard.writeText(profile.referral_code)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.02] py-16 text-ink-400">
        <LoaderCircle className="mr-2.5 size-5 animate-spin text-electric-400" />
        Checking application status...
      </div>
    )
  }

  if (profile?.role === 'ambassador') {
    return (
      <div className="rounded-3xl border border-emerald-400/20 bg-emerald-500/[0.06] p-8 text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/30">
          <BadgeCheck className="size-7" />
        </span>
        <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 font-mono text-[0.65rem] font-semibold tracking-wider text-emerald-300 uppercase">
          Approved · Dashboard Unlocked
        </span>
        <h3 className="mt-3 font-display text-2xl font-semibold text-white">
          You&apos;re a Verified Campus Ambassador
        </h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-ink-300">
          Your referral code and Ambassador Dashboard are active. Start sharing your link and
          completing tasks to earn GigBits and rewards.
        </p>

        {profile.referral_code && (
          <div className="mx-auto mt-6 inline-flex items-center gap-3 rounded-2xl border border-white/15 bg-ink-950/70 px-5 py-3">
            <div className="text-left">
              <p className="font-mono text-[0.6rem] tracking-widest text-ink-400 uppercase">
                Referral Code
              </p>
              <p className="font-mono text-lg font-bold tracking-wider text-white">
                {profile.referral_code}
              </p>
            </div>
            <button
              type="button"
              onClick={copyCode}
              className="grid size-9 place-items-center rounded-xl border border-white/10 text-ink-300 transition hover:bg-white/10 hover:text-white"
              aria-label="Copy referral code"
            >
              {copied ? <Check className="size-4 text-emerald-400" /> : <Copy className="size-4" />}
            </button>
          </div>
        )}

        <div className="mt-7">
          <Link
            to="/dashboard/ambassador"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-brand px-6 text-sm font-semibold text-white shadow-glow transition hover:opacity-95"
          >
            Open Ambassador Dashboard
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    )
  }

  if (existingApp?.status === 'pending') {
    return (
      <div className="rounded-3xl border border-amber-400/25 bg-amber-500/[0.06] p-8 text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-amber-500/15 text-amber-300 ring-1 ring-amber-400/30">
          <Clock className="size-7" />
        </span>
        <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 font-mono text-[0.65rem] font-semibold tracking-wider text-amber-300 uppercase">
          Status: Pending Review
        </span>
        <h3 className="mt-3 font-display text-2xl font-semibold text-white">
          Your Ambassador Application Is Pending
        </h3>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-300">
          Submitted for <strong className="text-white">{existingApp.college}</strong> (
          {existingApp.year}). Our admin team will review it shortly. Once approved, you&apos;ll
          receive your unique referral code and unlock the Ambassador Dashboard.
        </p>
      </div>
    )
  }

  if (existingApp?.status === 'rejected' && !reapplying) {
    return (
      <div className="rounded-3xl border border-rose-400/25 bg-rose-500/[0.06] p-8 text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-rose-500/15 text-rose-300 ring-1 ring-rose-400/30">
          <XCircle className="size-7" />
        </span>
        <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 px-3 py-1 font-mono text-[0.65rem] font-semibold tracking-wider text-rose-300 uppercase">
          Status: Not Approved
        </span>
        <h3 className="mt-3 font-display text-2xl font-semibold text-white">
          Application Not Selected This Time
        </h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-ink-300">
          You can update your profile and submit a new application anytime.
        </p>
        <Button className="mt-6" onClick={() => setReapplying(true)}>
          Apply Again
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-3xl border border-electric-400/20 bg-electric-500/[0.06] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-3.5">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand text-white shadow-glow">
            <Award className="size-5" />
          </span>
          <div>
            <h3 className="font-display text-lg font-semibold text-white">
              Apply for Campus Ambassador ({ambassador.cohortLabel})
            </h3>
            <p className="mt-0.5 text-sm text-ink-300">
              Represent GigTrix at your college, unlock your referral code, complete tasks, and earn
              certificates &amp; rewards.
            </p>
          </div>
        </div>
        <Link
          to="/ambassador"
          className="shrink-0 text-xs font-medium text-electric-300 underline-offset-4 hover:underline"
        >
          View roles &amp; rewards →
        </Link>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-4 rounded-3xl border border-white/[0.08] bg-white/[0.03] p-5 sm:p-7"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="st-amb-name" className="mb-1.5 block text-xs font-medium text-ink-300">
              Full Name *
            </label>
            <input
              id="st-amb-name"
              type="text"
              value={form.full_name}
              onChange={(e) => set('full_name', e.target.value)}
              placeholder="Your full name"
              className={cn(fieldCls, errors.full_name && 'border-rose-400')}
            />
            {errors.full_name && <p className="mt-1 text-xs text-rose-400">{errors.full_name}</p>}
          </div>
          <div>
            <label htmlFor="st-amb-email" className="mb-1.5 block text-xs font-medium text-ink-300">
              Email Address *
            </label>
            <input
              id="st-amb-email"
              type="email"
              value={form.email}
              onChange={(e) => set('email', e.target.value)}
              placeholder="you@college.edu"
              className={cn(fieldCls, errors.email && 'border-rose-400')}
            />
            {errors.email && <p className="mt-1 text-xs text-rose-400">{errors.email}</p>}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="st-amb-wa" className="mb-1.5 block text-xs font-medium text-ink-300">
              Phone / WhatsApp Number *
            </label>
            <input
              id="st-amb-wa"
              type="tel"
              value={form.whatsapp}
              onChange={(e) => set('whatsapp', e.target.value)}
              placeholder="+91 98765 43210"
              className={cn(fieldCls, errors.whatsapp && 'border-rose-400')}
            />
            {errors.whatsapp && <p className="mt-1 text-xs text-rose-400">{errors.whatsapp}</p>}
          </div>
          <div>
            <label htmlFor="st-amb-city" className="mb-1.5 block text-xs font-medium text-ink-300">
              City *
            </label>
            <input
              id="st-amb-city"
              type="text"
              value={form.city}
              onChange={(e) => set('city', e.target.value)}
              placeholder="e.g. Jaipur, Bengaluru"
              className={cn(fieldCls, errors.city && 'border-rose-400')}
            />
            {errors.city && <p className="mt-1 text-xs text-rose-400">{errors.city}</p>}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="st-amb-college" className="mb-1.5 block text-xs font-medium text-ink-300">
              College / University *
            </label>
            <input
              id="st-amb-college"
              type="text"
              value={form.college}
              onChange={(e) => set('college', e.target.value)}
              placeholder="Your institution name"
              className={cn(fieldCls, errors.college && 'border-rose-400')}
            />
            {errors.college && <p className="mt-1 text-xs text-rose-400">{errors.college}</p>}
          </div>
          <div>
            <label htmlFor="st-amb-year" className="mb-1.5 block text-xs font-medium text-ink-300">
              Course &amp; Year *
            </label>
            <input
              id="st-amb-year"
              type="text"
              value={form.year}
              onChange={(e) => set('year', e.target.value)}
              placeholder="B.Tech CSE, 2nd Year"
              className={cn(fieldCls, errors.year && 'border-rose-400')}
            />
            {errors.year && <p className="mt-1 text-xs text-rose-400">{errors.year}</p>}
          </div>
        </div>

        <div>
          <label htmlFor="st-amb-link" className="mb-1.5 block text-xs font-medium text-ink-300">
            LinkedIn / Instagram Profile URL (optional)
          </label>
          <input
            id="st-amb-link"
            type="url"
            value={form.linkedin_url}
            onChange={(e) => set('linkedin_url', e.target.value)}
            placeholder="https://www.linkedin.com/in/... or https://instagram.com/..."
            className={fieldCls}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="st-amb-clubs" className="mb-1.5 block text-xs font-medium text-ink-300">
              Clubs / Communities You&apos;re Part Of (optional)
            </label>
            <textarea
              id="st-amb-clubs"
              rows={2}
              value={form.clubs}
              onChange={(e) => set('clubs', e.target.value)}
              placeholder="e.g. Coding Club, GDSC, E-Cell, Robotics Society..."
              className={fieldCls}
            />
          </div>
          <div>
            <label htmlFor="st-amb-events" className="mb-1.5 block text-xs font-medium text-ink-300">
              Events You&apos;ve Led or Organized (optional)
            </label>
            <textarea
              id="st-amb-events"
              rows={2}
              value={form.events_led}
              onChange={(e) => set('events_led', e.target.value)}
              placeholder="e.g. TechFest 2026 Coordinator, Hackathon Lead..."
              className={fieldCls}
            />
          </div>
        </div>

        <div>
          <label htmlFor="st-amb-why" className="mb-1.5 block text-xs font-medium text-ink-300">
            Reason for Joining *
          </label>
          <textarea
            id="st-amb-why"
            rows={4}
            value={form.motivation}
            onChange={(e) => set('motivation', e.target.value)}
            placeholder="Tell us about your campus network, clubs, or why you want to represent GigTrix..."
            className={cn(fieldCls, errors.motivation && 'border-rose-400')}
          />
          {errors.motivation && <p className="mt-1 text-xs text-rose-400">{errors.motivation}</p>}
        </div>

        {serverError && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-200">
            <CircleAlert className="mt-0.5 size-4 shrink-0" />
            {serverError}
          </div>
        )}

        <Button type="submit" size="lg" disabled={submitting} className="w-full sm:w-auto">
          {submitting ? (
            <>
              <LoaderCircle className="size-4 animate-spin" />
              Submitting...
            </>
          ) : (
            <>
              Submit Application
              <Send className="size-4" />
            </>
          )}
        </Button>
      </form>
    </div>
  )
}
