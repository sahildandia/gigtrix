import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowRight,
  BadgeCheck,
  Check,
  CircleAlert,
  CircleCheck,
  Clock,
  Copy,
  ExternalLink,
  FileText,
  KeyRound,
  LoaderCircle,
  LogIn,
  Send,
  Trash2,
  Upload,
  X,
  XCircle,
} from 'lucide-react'
import { AmbassadorAgreementContent } from './AmbassadorAgreementContent'
import { ambassador } from '../../data/content'
import { useAuth } from '../../context/AuthContext'
import { uploadAsset } from '../../lib/dataService'
import { expireOverdueApplications, getDeadlineStatus } from '../../lib/onboardingDeadline'
import { isSupabaseConfigured, supabase } from '../../lib/supabase'
import { cn } from '../../lib/cn'
import { Button } from '../ui/Button'
import { Container } from '../ui/Container'
import { SectionHeading } from '../ui/SectionHeading'

const inputCls =
  'w-full rounded-xl border bg-white px-4 py-3 text-sm text-ink-950 placeholder:text-ink-400 outline-none transition focus:border-electric-500 focus:ring-2 focus:ring-electric-500/20'

function generatePassword() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789'
  const buf = new Uint32Array(8)
  crypto.getRandomValues(buf)
  const part1 = Array.from(buf.slice(0, 4), (n) => chars[n % chars.length]).join('')
  const part2 = Array.from(buf.slice(4, 8), (n) => chars[n % chars.length]).join('')
  return `GT-${part1}-${part2}`
}

function validate(v, agreed) {
  const err = {}
  if (v.name.trim().length < 2) err.name = 'Enter your full name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) err.email = 'Enter a valid email.'
  if (v.whatsapp.trim().length < 8) err.whatsapp = 'Enter a valid phone / WhatsApp number.'
  if (v.college.trim().length < 2) err.college = 'Enter your college or university.'
  if (v.course_year.trim().length < 2) err.course_year = 'e.g. B.Tech CSE, 2nd Year'
  if (v.city.trim().length < 2) err.city = 'Enter your city.'
  if (v.motivation.trim().length < 20) {
    err.motivation = 'Share at least 20 characters about why you want to join.'
  }
  if (!agreed) {
    err.agreed = 'Please read and accept the Campus Ambassador Agreement to submit your application.'
  }
  return err
}

export function AmbassadorForm() {
  const { user, profile, loading: authLoading } = useAuth()
  const [existingApp, setExistingApp] = useState(null)
  const [checkingApp, setCheckingApp] = useState(false)
  const [copiedField, setCopiedField] = useState('')
  const [reapplying, setReapplying] = useState(false)
  const [agreed, setAgreed] = useState(false)
  const [termsOpen, setTermsOpen] = useState(false)
  const [credentials, setCredentials] = useState(null) // { email, password, existingAccount, needsConfirm }

  const [form, setForm] = useState({
    name: '',
    email: '',
    whatsapp: '',
    college: '',
    course_year: '',
    city: '',
    linkedin_url: '',
    portfolio_url: '',
    clubs: '',
    events_led: '',
    motivation: '',
  })
  const [resumeFile, setResumeFile] = useState(null)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // idle | submitting | sent | error
  const [serverError, setServerError] = useState('')

  // Close agreement modal on Escape & lock scroll
  useEffect(() => {
    if (!termsOpen) return
    document.body.style.overflow = 'hidden'
    const onKey = (e) => {
      if (e.key === 'Escape') setTermsOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [termsOpen])

  // Pre-fill form from signed-in profile
  useEffect(() => {
    if (!profile && !user) return
    setForm((p) => ({
      ...p,
      name: p.name || profile?.full_name || '',
      email: p.email || profile?.email || user?.email || '',
      college: p.college || profile?.college || '',
      course_year: p.course_year || profile?.year || '',
      linkedin_url: p.linkedin_url || profile?.linkedin_url || '',
    }))
  }, [profile, user])

  // Check if signed-in user already has an ambassador application (auto-expiring overdue rows first)
  useEffect(() => {
    if (!user || !isSupabaseConfigured || !supabase) {
      setExistingApp(null)
      return
    }
    let cancelled = false
    setCheckingApp(true)
    ;(async () => {
      await expireOverdueApplications()
      const { data } = await supabase
        .from('ambassador_applications')
        .select('id, status, college, year, created_at, onboarding_deadline_at, rejection_reason, onboarding_submitted_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle()
      if (!cancelled) {
        setExistingApp(data || null)
        setCheckingApp(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [user, status])

  const copyText = async (key, text) => {
    if (!text) return
    await navigator.clipboard.writeText(text)
    setCopiedField(key)
    setTimeout(() => setCopiedField(''), 1800)
  }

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

  const onSubmit = async (e) => {
    e.preventDefault()
    const nextErrors = validate(form, agreed)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    if (!isSupabaseConfigured || !supabase) {
      setServerError('Supabase is not configured yet.')
      setStatus('error')
      return
    }

    setStatus('submitting')
    setServerError('')

    const email = form.email.trim().toLowerCase()
    let linkedUserId = user?.id || null
    let generatedPassword = null
    let existingAccount = false
    let needsConfirm = false

    // Auto-create Onboarding Dashboard account with Gmail ID + auto-generated password if not signed in
    if (!linkedUserId) {
      generatedPassword = generatePassword()
      const { data: signUpData, error: signUpErr } = await supabase.auth.signUp({
        email,
        password: generatedPassword,
        options: {
          data: {
            full_name: form.name.trim(),
            college: form.college.trim(),
            year: form.course_year.trim(),
            role: 'student',
          },
        },
      })

      if (signUpErr) {
        const msg = String(signUpErr.message || '').toLowerCase()
        if (msg.includes('already registered') || msg.includes('already exists')) {
          existingAccount = true
          generatedPassword = null
        } else {
          setServerError(signUpErr.message || 'Could not create your onboarding account. Please try again.')
          setStatus('error')
          return
        }
      } else {
        linkedUserId = signUpData?.user?.id || null
        needsConfirm = !signUpData?.session
      }
    }

    let uploadedResumeUrl = ''
    if (resumeFile) {
      try {
        uploadedResumeUrl = await uploadAsset('proofs', `${linkedUserId || 'applicant'}/resume`, resumeFile)
      } catch (upErr) {
        setServerError(upErr?.message || 'Could not upload resume. Please try again.')
        setStatus('error')
        return
      }
    }

    const { data, error } = await supabase
      .from('ambassador_applications')
      .insert({
        user_id: linkedUserId,
        full_name: form.name.trim(),
        email,
        whatsapp: form.whatsapp.trim(),
        college: form.college.trim(),
        year: form.course_year.trim(),
        city: form.city.trim(),
        linkedin_url: form.linkedin_url.trim() || '',
        portfolio_url: form.portfolio_url.trim() || '',
        resume_url: uploadedResumeUrl,
        clubs: form.clubs.trim(),
        events_led: form.events_led.trim(),
        motivation: form.motivation.trim(),
        cohort: ambassador.cohortLabel,
        status: 'pending',
      })
      .select('id, status, college, year, created_at')
      .single()

    if (error) {
      setServerError(error.message || 'Could not submit application. Please try again.')
      setStatus('error')
      return
    }

    setCredentials({
      email,
      password: generatedPassword,
      existingAccount,
      needsConfirm,
    })
    setExistingApp(data)
    setReapplying(false)
    setStatus('sent')
  }

  const isAmbassador = profile?.role === 'ambassador'
  const showSubmittedWithCreds = status === 'sent' && credentials
  const showPending = existingApp?.status === 'pending' && !isAmbassador && !showSubmittedWithCreds
  const showRejected = existingApp?.status === 'rejected' && !isAmbassador && !reapplying && !showSubmittedWithCreds
  const onboardingDone = Boolean(existingApp?.task1_proof_url && existingApp?.task2_proof_url)

  return (
    <section id="apply" aria-labelledby="apply-title" className="relative overflow-hidden bg-white py-24 text-ink-950 sm:py-32">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[28rem] bg-grid-light mask-fade-b opacity-45" />

      <Container className="relative">
        <div className="mx-auto max-w-3xl">
          <SectionHeading
            index="06"
            eyebrow="Apply Now"
            align="center"
            title={
              <span id="apply-title">
                Campus Ambassador <span className="text-gradient-dark">Application</span>
              </span>
            }
            description={`Submit your application for the ${ambassador.cohortLabel} — you'll instantly get your Onboarding Dashboard login to complete the 5 required tasks.`}
          />

          <div className="mt-10 rounded-3xl border border-ink-950/[0.08] bg-mist-50 p-6 shadow-card sm:p-8">
            {authLoading || checkingApp ? (
              <div className="flex items-center justify-center py-12 text-ink-500">
                <LoaderCircle className="mr-2.5 size-5 animate-spin text-electric-500" />
                <span className="text-sm font-medium">Checking your status...</span>
              </div>
            ) : !user ? (
              <div className="py-8 text-center">
                <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand-soft text-electric-600 ring-1 ring-electric-500/15">
                  <LogIn className="size-6" />
                </span>
                <h3 className="mt-5 font-display text-2xl font-semibold text-ink-950">
                  Sign in to Access the Application Form
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-600">
                  Please log in to your GigTrix student account first. Once signed in, you can
                  submit your Campus Ambassador application and complete the 5 onboarding tasks.
                </p>
                <div className="mx-auto mt-7 flex max-w-sm flex-col gap-3">
                  <Link
                    to="/login"
                    className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-brand px-6 text-sm font-semibold text-white shadow-glow transition hover:-translate-y-0.5"
                  >
                    Login to Dashboard
                    <ArrowRight className="size-4" />
                  </Link>
                </div>
              </div>
            ) : isAmbassador ? (
              <div className="py-6 text-center">
                <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-emerald-500/10 text-emerald-600 ring-1 ring-emerald-500/20">
                  <BadgeCheck className="size-7" />
                </span>
                <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 font-mono text-[0.68rem] font-semibold tracking-wider text-emerald-700 uppercase">
                  Approved · Dashboard Unlocked
                </span>
                <h3 className="mt-3 font-display text-2xl font-semibold text-ink-950">
                  You&apos;re a Verified Campus Ambassador!
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm text-ink-600">
                  Share your unique referral code, complete tasks, upload proofs, and climb the
                  leaderboard from your Ambassador Dashboard.
                </p>
                {profile?.referral_code && (
                  <div className="mx-auto mt-5 inline-flex items-center gap-2 rounded-2xl border border-ink-950/10 bg-white px-4 py-2.5 shadow-xs">
                    <span className="font-mono text-xs text-ink-500">Referral ID:</span>
                    <span className="font-mono text-sm font-bold text-ink-950">{profile.referral_code}</span>
                    <button
                      type="button"
                      onClick={() => copyText('ref', profile.referral_code)}
                      className="rounded-lg bg-mist-100 p-1.5 text-ink-700 transition hover:bg-electric-500/10 hover:text-electric-600"
                      aria-label="Copy referral code"
                    >
                      {copiedField === 'ref' ? <Check className="size-3.5 text-emerald-600" /> : <Copy className="size-3.5" />}
                    </button>
                  </div>
                )}
                <div className="mt-6">
                  <Link
                    to="/dashboard/ambassador"
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-brand px-7 text-sm font-semibold text-white shadow-glow transition hover:-translate-y-0.5"
                  >
                    Open Ambassador Dashboard <ArrowRight className="size-4" />
                  </Link>
                </div>
              </div>
            ) : showSubmittedWithCreds ? (
              <div className="py-4 text-center">
                <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-emerald-500/10 text-emerald-600 ring-1 ring-emerald-500/20">
                  <CircleCheck className="size-7" />
                </span>
                <h3 className="mt-4 font-display text-2xl font-bold text-ink-950">
                  Application Submitted!
                </h3>
                <p className="mx-auto mt-2 max-w-lg text-sm text-ink-600">
                  Your next step is to open your <strong>Onboarding Dashboard</strong> and submit
                  proof for the <strong>5 mandatory onboarding tasks within 5 days</strong> (Unstop
                  Quiz 10 referrals, Event Post on Instagram, LinkedIn, Instagram &amp; WhatsApp) —
                  otherwise your application will be automatically rejected.
                </p>

                {/* Auto-generated Credentials Box */}
                <div className="mx-auto mt-6 max-w-md rounded-2xl border border-electric-500/25 bg-white p-5 text-left shadow-sm">
                  <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-electric-700 uppercase">
                    <KeyRound className="size-4" />
                    Your Onboarding Dashboard Login
                  </div>

                  <div className="mt-4 space-y-3">
                    <div className="flex items-center justify-between gap-2 rounded-xl border border-ink-950/10 bg-mist-50 px-3.5 py-2.5">
                      <div className="min-w-0">
                        <p className="font-mono text-[0.62rem] tracking-wider text-ink-500 uppercase">
                          Login ID (Email)
                        </p>
                        <p className="truncate font-mono text-sm font-semibold text-ink-950">
                          {credentials.email}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyText('email', credentials.email)}
                        className="grid size-8 shrink-0 place-items-center rounded-lg bg-white text-ink-700 ring-1 ring-ink-950/10 transition hover:text-electric-600"
                        aria-label="Copy email"
                      >
                        {copiedField === 'email' ? (
                          <Check className="size-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="size-3.5" />
                        )}
                      </button>
                    </div>

                    {credentials.password ? (
                      <div className="flex items-center justify-between gap-2 rounded-xl border border-ink-950/10 bg-mist-50 px-3.5 py-2.5">
                        <div className="min-w-0">
                          <p className="font-mono text-[0.62rem] tracking-wider text-ink-500 uppercase">
                            Auto-Generated Password
                          </p>
                          <p className="font-mono text-sm font-bold text-electric-700">
                            {credentials.password}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyText('pass', credentials.password)}
                          className="grid size-8 shrink-0 place-items-center rounded-lg bg-white text-ink-700 ring-1 ring-ink-950/10 transition hover:text-electric-600"
                          aria-label="Copy password"
                        >
                          {copiedField === 'pass' ? (
                            <Check className="size-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="size-3.5" />
                          )}
                        </button>
                      </div>
                    ) : credentials.existingAccount ? (
                      <p className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800">
                        An account with this email already exists — sign in to the Onboarding
                        Dashboard using your existing password.
                      </p>
                    ) : (
                      <p className="rounded-xl border border-ink-950/10 bg-mist-50 px-3.5 py-2.5 text-xs text-ink-600">
                        You are already signed in — click the button below to complete your 5
                        onboarding tasks right away.
                      </p>
                    )}
                  </div>

                  {credentials.password && (
                    <p className="mt-3 text-[0.72rem] text-ink-500">
                      Save this password now so you can log back in anytime.
                      {credentials.needsConfirm &&
                        ' If email verification is enabled, check your inbox before signing in.'}
                    </p>
                  )}
                </div>

                <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
                  <Link
                    to="/onboarding"
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-brand px-7 text-sm font-semibold text-white shadow-glow transition hover:-translate-y-0.5"
                  >
                    Open Onboarding Dashboard <ArrowRight className="size-4" />
                  </Link>
                </div>
              </div>
            ) : showPending ? (
              (() => {
                const deadline = getDeadlineStatus(existingApp)
                return (
                  <div className="py-6 text-center">
                    <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-amber-500/10 text-amber-600 ring-1 ring-amber-500/20">
                      <Clock className="size-7" />
                    </span>
                    <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-3 py-1 font-mono text-[0.68rem] font-semibold tracking-wider text-amber-700 uppercase">
                      {onboardingDone ? 'Status: Tasks Submitted · Under Review' : 'Status: Onboarding Pending'}
                    </span>
                    {!onboardingDone && !deadline.expired && deadline.label && (
                      <p className="mx-auto mt-3 inline-flex max-w-md items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3.5 py-1.5 text-xs font-semibold text-amber-900">
                        ⏰ {deadline.label} — complete within 5 days or application auto-rejects
                      </p>
                    )}
                    <h3 className="mt-3 font-display text-2xl font-semibold text-ink-950">
                      {onboardingDone
                        ? 'Your Onboarding Proofs Are Under Review'
                        : 'Complete Your 5 Onboarding Tasks'}
                    </h3>
                    <p className="mx-auto mt-2 max-w-md text-sm text-ink-600">
                      {onboardingDone
                        ? `We received your onboarding task proofs for ${existingApp.college}. Our team will review and approve your dashboard shortly.`
                        : `Open your Onboarding Dashboard to submit proof for all 5 tasks (Unstop Quiz, Event Post, LinkedIn, Instagram & WhatsApp) within 5 days.`}
                    </p>
                    <div className="mt-6">
                      <Link
                        to="/onboarding"
                        className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-brand px-7 text-sm font-semibold text-white shadow-glow transition hover:-translate-y-0.5"
                      >
                        {onboardingDone ? 'View / Update Onboarding Proofs' : 'Open Onboarding Dashboard'}
                        <ArrowRight className="size-4" />
                      </Link>
                    </div>
                  </div>
                )
              })()
            ) : showRejected ? (
              <div className="py-6 text-center">
                <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-rose-500/10 text-rose-600 ring-1 ring-rose-500/20">
                  <XCircle className="size-7" />
                </span>
                <h3 className="mt-4 font-display text-2xl font-semibold text-ink-950">
                  Previous Application Not Approved
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm text-ink-600">
                  {existingApp.rejection_reason ||
                    "Your last application wasn't approved this time. You're welcome to apply again with updated details."}
                </p>
                <div className="mt-6">
                  <Button size="lg" onClick={() => setReapplying(true)}>
                    Apply Again <ArrowRight className="size-4" />
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={onSubmit} noValidate className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="amb-name" className="mb-1.5 block text-xs font-semibold text-ink-700">
                      Full Name *
                    </label>
                    <input
                      id="amb-name"
                      type="text"
                      value={form.name}
                      onChange={(e) => set('name', e.target.value)}
                      placeholder="Your full name"
                      className={cn(inputCls, errors.name ? 'border-rose-400' : 'border-ink-950/10')}
                    />
                    {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
                  </div>

                  <div>
                    <label htmlFor="amb-email" className="mb-1.5 block text-xs font-semibold text-ink-700">
                      Email Address (Gmail ID) *
                    </label>
                    <input
                      id="amb-email"
                      type="email"
                      value={form.email}
                      onChange={(e) => set('email', e.target.value)}
                      placeholder="you@gmail.com"
                      className={cn(inputCls, errors.email ? 'border-rose-400' : 'border-ink-950/10')}
                    />
                    {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="amb-whatsapp" className="mb-1.5 block text-xs font-semibold text-ink-700">
                      Phone / WhatsApp Number *
                    </label>
                    <input
                      id="amb-whatsapp"
                      type="tel"
                      value={form.whatsapp}
                      onChange={(e) => set('whatsapp', e.target.value)}
                      placeholder="+91 98765 43210"
                      className={cn(inputCls, errors.whatsapp ? 'border-rose-400' : 'border-ink-950/10')}
                    />
                    {errors.whatsapp && <p className="mt-1 text-xs text-rose-600">{errors.whatsapp}</p>}
                  </div>

                  <div>
                    <label htmlFor="amb-city" className="mb-1.5 block text-xs font-semibold text-ink-700">
                      City *
                    </label>
                    <input
                      id="amb-city"
                      type="text"
                      value={form.city}
                      onChange={(e) => set('city', e.target.value)}
                      placeholder="e.g. Delhi, Mumbai, Bengaluru"
                      className={cn(inputCls, errors.city ? 'border-rose-400' : 'border-ink-950/10')}
                    />
                    {errors.city && <p className="mt-1 text-xs text-rose-600">{errors.city}</p>}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="amb-college" className="mb-1.5 block text-xs font-semibold text-ink-700">
                      College / University *
                    </label>
                    <input
                      id="amb-college"
                      type="text"
                      value={form.college}
                      onChange={(e) => set('college', e.target.value)}
                      placeholder="Your campus name"
                      className={cn(inputCls, errors.college ? 'border-rose-400' : 'border-ink-950/10')}
                    />
                    {errors.college && <p className="mt-1 text-xs text-rose-600">{errors.college}</p>}
                  </div>

                  <div>
                    <label htmlFor="amb-year" className="mb-1.5 block text-xs font-semibold text-ink-700">
                      Course &amp; Year *
                    </label>
                    <input
                      id="amb-year"
                      type="text"
                      value={form.course_year}
                      onChange={(e) => set('course_year', e.target.value)}
                      placeholder="e.g. B.Tech CSE, 2nd Year"
                      className={cn(inputCls, errors.course_year ? 'border-rose-400' : 'border-ink-950/10')}
                    />
                    {errors.course_year && <p className="mt-1 text-xs text-rose-600">{errors.course_year}</p>}
                  </div>
                </div>

                <div>
                  <label htmlFor="amb-linkedin" className="mb-1.5 block text-xs font-semibold text-ink-700">
                    LinkedIn / Instagram Profile URL (optional)
                  </label>
                  <input
                    id="amb-linkedin"
                    type="url"
                    value={form.linkedin_url}
                    onChange={(e) => set('linkedin_url', e.target.value)}
                    placeholder="https://www.linkedin.com/in/... or https://instagram.com/..."
                    className={cn(inputCls, 'border-ink-950/10')}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="amb-portfolio" className="mb-1.5 block text-xs font-semibold text-ink-700">
                      Portfolio / GitHub URL (optional)
                    </label>
                    <input
                      id="amb-portfolio"
                      type="url"
                      value={form.portfolio_url}
                      onChange={(e) => set('portfolio_url', e.target.value)}
                      placeholder="https://yourportfolio.com"
                      className={cn(inputCls, 'border-ink-950/10')}
                    />
                  </div>
                  <div>
                    <span className="mb-1.5 block text-xs font-semibold text-ink-700">
                      Resume / CV (optional · PDF/DOC, max 5 MB)
                    </span>
                    {resumeFile ? (
                      <div className="flex h-[46px] items-center gap-2.5 rounded-xl border border-emerald-300 bg-emerald-50/70 px-3">
                        <FileText className="size-4 shrink-0 text-emerald-600" />
                        <span className="min-w-0 flex-1 truncate text-xs font-medium text-ink-900">
                          {resumeFile.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => setResumeFile(null)}
                          aria-label="Remove resume"
                          className="grid size-7 shrink-0 place-items-center rounded-lg text-ink-500 transition hover:bg-rose-100 hover:text-rose-600"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    ) : (
                      <label className="flex h-[46px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-ink-950/20 bg-white px-3 text-xs font-medium text-ink-600 transition hover:border-electric-500 hover:text-electric-700">
                        <Upload className="size-4" /> Upload Resume
                        <input
                          type="file"
                          accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                          className="sr-only"
                          onChange={(e) => {
                            const f = e.target.files?.[0]
                            e.target.value = ''
                            if (!f) return
                            if (f.size > 5 * 1024 * 1024) {
                              setErrors((p) => ({ ...p, resume: 'Resume must be smaller than 5 MB.' }))
                              return
                            }
                            setResumeFile(f)
                            setErrors((p) => {
                              const n = { ...p }
                              delete n.resume
                              return n
                            })
                          }}
                        />
                      </label>
                    )}
                    {errors.resume && <p className="mt-1 text-xs text-rose-600">{errors.resume}</p>}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="amb-clubs" className="mb-1.5 block text-xs font-semibold text-ink-700">
                      Clubs / Communities You&apos;re Part Of (optional)
                    </label>
                    <textarea
                      id="amb-clubs"
                      rows={2}
                      value={form.clubs}
                      onChange={(e) => set('clubs', e.target.value)}
                      placeholder="e.g. Coding Club, GDSC, E-Cell, Robotics Society..."
                      className={cn(inputCls, 'border-ink-950/10')}
                    />
                  </div>
                  <div>
                    <label htmlFor="amb-events" className="mb-1.5 block text-xs font-semibold text-ink-700">
                      Events You&apos;ve Led or Organized (optional)
                    </label>
                    <textarea
                      id="amb-events"
                      rows={2}
                      value={form.events_led}
                      onChange={(e) => set('events_led', e.target.value)}
                      placeholder="e.g. TechFest 2026 Coordinator, Hackathon Lead..."
                      className={cn(inputCls, 'border-ink-950/10')}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="amb-why" className="mb-1.5 block text-xs font-semibold text-ink-700">
                    Reason for Joining *
                  </label>
                  <textarea
                    id="amb-why"
                    rows={4}
                    value={form.motivation}
                    onChange={(e) => set('motivation', e.target.value)}
                    placeholder="Tell us about your campus community, interests, or why you want to represent GigTrix..."
                    className={cn(inputCls, errors.motivation ? 'border-rose-400' : 'border-ink-950/10')}
                  />
                  {errors.motivation && <p className="mt-1 text-xs text-rose-600">{errors.motivation}</p>}
                </div>

                {/* Required Terms & Conditions acceptance */}
                <div
                  className={cn(
                    'rounded-2xl border p-4 transition-colors',
                    errors.agreed
                      ? 'border-rose-300 bg-rose-50/70'
                      : agreed
                        ? 'border-emerald-300 bg-emerald-50/60'
                        : 'border-ink-950/10 bg-white',
                  )}
                >
                  <div className="flex items-start gap-3">
                    <input
                      id="amb-agree"
                      type="checkbox"
                      checked={agreed}
                      onChange={(e) => {
                        setAgreed(e.target.checked)
                        if (errors.agreed) {
                          setErrors((p) => {
                            const next = { ...p }
                            delete next.agreed
                            return next
                          })
                        }
                      }}
                      className="mt-1 size-4 shrink-0 cursor-pointer rounded accent-electric-600"
                    />
                    <label htmlFor="amb-agree" className="min-w-0 flex-1 text-xs leading-relaxed text-ink-700 sm:text-[0.82rem]">
                      I have read and understood the{' '}
                      <button
                        type="button"
                        onClick={() => setTermsOpen(true)}
                        className="inline text-left font-semibold text-electric-600 underline underline-offset-2 transition hover:text-electric-700"
                      >
                        GIGTRIX Campus Ambassador Agreement (2027–28 Cohort)
                      </button>
                      , including the Code of Conduct, Duplicate Entries &amp; Fraud Prevention Policy,
                      Brand Misuse Policy, Suspension/Termination Policy, and Declaration (Section 21).
                      I understand that all 5 onboarding tasks must be completed within 5 days of
                      applying or my application will be automatically rejected. *
                    </label>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-3 pl-7">
                    <button
                      type="button"
                      onClick={() => setTermsOpen(true)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-mist-100 px-3 py-1 text-[0.72rem] font-semibold text-ink-800 transition hover:bg-electric-500/10 hover:text-electric-700"
                    >
                      <FileText className="size-3.5" />
                      Read Full Agreement
                    </button>
                    <Link
                      to="/ambassador-terms"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[0.72rem] font-medium text-ink-500 transition hover:text-ink-900"
                    >
                      Open in new tab
                      <ExternalLink className="size-3" />
                    </Link>
                  </div>
                  {errors.agreed && <p className="mt-2 pl-7 text-xs text-rose-600">{errors.agreed}</p>}
                </div>

                {status === 'error' && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                    <CircleAlert className="mt-0.5 size-4 shrink-0" />
                    <span>{serverError}</span>
                  </div>
                )}

                <Button
                  type="submit"
                  size="lg"
                  disabled={status === 'submitting'}
                  className="h-auto min-h-12 w-full whitespace-normal px-5 py-3 text-center leading-snug"
                >
                  {status === 'submitting' ? (
                    <>
                      <LoaderCircle className="size-4 shrink-0 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <span className="sm:hidden">Submit &amp; Get Onboarding Link</span>
                      <span className="hidden sm:inline">Submit Application &amp; Get Onboarding Link</span>
                      <Send className="size-4 shrink-0" />
                    </>
                  )}
                </Button>
              </form>
            )}
          </div>
        </div>
      </Container>

      {/* Scrollable Ambassador Agreement Modal */}
      <AnimatePresence>
        {termsOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-ink-950/75 p-3 backdrop-blur-sm sm:p-6"
            onClick={() => setTermsOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="agreement-modal-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 16 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[88dvh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between gap-4 border-b border-ink-950/10 px-5 py-4 sm:px-7">
                <div className="min-w-0">
                  <p className="font-mono text-[0.65rem] font-semibold tracking-[0.18em] text-electric-600 uppercase">
                    2027–28 Cohort · Pan India
                  </p>
                  <h2 id="agreement-modal-title" className="truncate font-display text-lg font-bold text-ink-950">
                    Campus Ambassador Agreement
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setTermsOpen(false)}
                  aria-label="Close agreement"
                  className="grid size-9 shrink-0 place-items-center rounded-full border border-ink-950/10 text-ink-600 transition hover:bg-mist-100 hover:text-ink-950"
                >
                  <X className="size-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-7">
                <AmbassadorAgreementContent />
              </div>

              <div className="flex flex-col-reverse items-stretch justify-between gap-2.5 border-t border-ink-950/10 bg-mist-50 px-5 py-4 sm:flex-row sm:items-center sm:px-7">
                <Link
                  to="/ambassador-terms"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-ink-600 transition hover:text-ink-950"
                >
                  Open printable page <ExternalLink className="size-3.5" />
                </Link>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => setTermsOpen(false)}
                    className="h-10 rounded-full border border-ink-950/15 bg-white px-5 text-sm font-medium text-ink-800 transition hover:bg-mist-100"
                  >
                    Close
                  </button>
                  <Button
                    size="sm"
                    className="h-10 px-6"
                    onClick={() => {
                      setAgreed(true)
                      if (errors.agreed) {
                        setErrors((p) => {
                          const next = { ...p }
                          delete next.agreed
                          return next
                        })
                      }
                      setTermsOpen(false)
                    }}
                  >
                    <Check className="size-4" />I Accept the Agreement
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
