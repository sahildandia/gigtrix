import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BadgeCheck,
  Check,
  CircleAlert,
  CircleCheck,
  Clock,
  Copy,
  LoaderCircle,
  LogIn,
  Send,
  XCircle,
} from 'lucide-react'
import { ambassador } from '../../data/content'
import { useAuth } from '../../context/AuthContext'
import { isSupabaseConfigured, supabase } from '../../lib/supabase'
import { cn } from '../../lib/cn'
import { Button } from '../ui/Button'
import { Container } from '../ui/Container'
import { SectionHeading } from '../ui/SectionHeading'

const inputCls =
  'w-full rounded-xl border bg-white px-4 py-3 text-sm text-ink-950 placeholder:text-ink-400 outline-none transition focus:border-electric-500 focus:ring-2 focus:ring-electric-500/20'

function validate(v) {
  const err = {}
  if (v.name.trim().length < 2) err.name = 'Enter your full name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) err.email = 'Enter a valid email.'
  if (v.whatsapp.trim().length < 8) err.whatsapp = 'Enter a valid phone / WhatsApp number.'
  if (v.college.trim().length < 2) err.college = 'Enter your college or university.'
  if (v.course_year.trim().length < 2) err.course_year = 'e.g. B.Tech CSE, 2nd Year'
  if (v.city.trim().length < 2) err.city = 'Enter your city.'
  if (v.motivation.trim().length < 20) err.motivation = 'Share at least 20 characters about why you want to join.'
  return err
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4 shrink-0" aria-hidden="true">
      <path d="M22.5 12.2c0-.7-.1-1.4-.2-2H12v3.9h5.9a5 5 0 0 1-2.2 3.3v2.7h3.5c2.1-1.9 3.3-4.7 3.3-7.9Z" fill="#4285F4" />
      <path d="M12 23c3 0 5.5-1 7.3-2.7l-3.5-2.7c-1 .7-2.2 1.1-3.8 1.1-2.9 0-5.4-2-6.3-4.6H2v2.9A11 11 0 0 0 12 23Z" fill="#34A853" />
      <path d="M5.7 14.1a6.6 6.6 0 0 1 0-4.2V7H2a11 11 0 0 0 0 10l3.7-2.9Z" fill="#FBBC05" />
      <path d="M12 5.3c1.6 0 3.1.6 4.2 1.6l3.2-3.2A10.6 10.6 0 0 0 12 1 11 11 0 0 0 2 7l3.7 2.9C6.6 7.3 9.1 5.3 12 5.3Z" fill="#EA4335" />
    </svg>
  )
}

export function AmbassadorForm() {
  const { user, profile, loading: authLoading } = useAuth()
  const [existingApp, setExistingApp] = useState(null)
  const [checkingApp, setCheckingApp] = useState(false)
  const [copied, setCopied] = useState(false)
  const [oauthError, setOauthError] = useState('')
  const [reapplying, setReapplying] = useState(false)

  const [form, setForm] = useState({
    name: '',
    email: '',
    whatsapp: '',
    college: '',
    course_year: '',
    city: '',
    linkedin_url: '',
    clubs: '',
    events_led: '',
    motivation: '',
  })
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // idle | submitting | sent | error
  const [serverError, setServerError] = useState('')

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

  // Check if user already has an ambassador application
  useEffect(() => {
    if (!user || !isSupabaseConfigured || !supabase) {
      setExistingApp(null)
      return
    }
    let cancelled = false
    setCheckingApp(true)
    supabase
      .from('ambassador_applications')
      .select('id, status, college, year, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()
      .then(({ data }) => {
        if (!cancelled) {
          setExistingApp(data || null)
          setCheckingApp(false)
        }
      })
    return () => {
      cancelled = true
    }
  }, [user, status])

  const handleGoogleSignIn = async () => {
    setOauthError('')
    if (!isSupabaseConfigured || !supabase) {
      setOauthError('Authentication service is not configured.')
      return
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/ambassador#apply`,
      },
    })
    if (error) {
      setOauthError(error.message || 'Google sign-in is not enabled yet. Please sign in with email.')
    }
  }

  const copyCode = async () => {
    if (!profile?.referral_code) return
    await navigator.clipboard.writeText(profile.referral_code)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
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
    const nextErrors = validate(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    if (!isSupabaseConfigured || !supabase) {
      setServerError('Supabase is not configured yet.')
      setStatus('error')
      return
    }

    setStatus('submitting')
    setServerError('')

    const { data, error } = await supabase
      .from('ambassador_applications')
      .insert({
        user_id: user?.id || null,
        full_name: form.name.trim(),
        email: form.email.trim(),
        whatsapp: form.whatsapp.trim(),
        college: form.college.trim(),
        year: form.course_year.trim(),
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

    if (error) {
      setServerError(error.message || 'Could not submit application. Please try again.')
      setStatus('error')
      return
    }

    setExistingApp(data)
    setReapplying(false)
    setStatus('sent')
  }

  const isAmbassador = profile?.role === 'ambassador'
  const showPending = existingApp?.status === 'pending' && !isAmbassador
  const showRejected = existingApp?.status === 'rejected' && !isAmbassador && !reapplying

  return (
    <section id="apply" className="relative bg-white py-16 text-ink-950 sm:py-24">
      <Container>
        <div className="mx-auto max-w-3xl">
          <SectionHeading
            align="center"
            index="06"
            eyebrow="Apply Now"
            title={
              <>
                Campus Ambassador <span className="text-gradient-dark">Application</span>
              </>
            }
            description={`Sign in, apply for the ${ambassador.cohortLabel}, and track your live status right here.`}
          />

          <div className="mt-10 rounded-3xl border border-ink-950/[0.08] bg-mist-50 p-6 shadow-card sm:p-8">
            {authLoading || checkingApp ? (
              <div className="flex items-center justify-center py-12 text-ink-500">
                <LoaderCircle className="mr-2.5 size-5 animate-spin text-electric-500" />
                <span className="text-sm font-medium">Checking your status...</span>
              </div>
            ) : !user ? (
              <div className="py-6 text-center">
                <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand-soft text-electric-600 ring-1 ring-electric-500/15">
                  <LogIn className="size-6" />
                </span>
                <h3 className="mt-5 font-display text-2xl font-semibold text-ink-950">
                  Sign in to Apply
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-600">
                  Sign in with Google or your GigTrix account so you can submit your application,
                  track its status, and unlock your Ambassador Dashboard once approved.
                </p>

                <div className="mx-auto mt-7 flex max-w-sm flex-col gap-3">
                  <button
                    type="button"
                    onClick={handleGoogleSignIn}
                    className="inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-full border border-ink-950/15 bg-white px-5 text-sm font-semibold text-ink-900 shadow-xs transition hover:border-ink-950/25 hover:bg-mist-50"
                  >
                    <GoogleIcon />
                    Continue with Google
                  </button>
                  <Link
                    to="/login"
                    className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-ink-950 px-5 text-sm font-semibold text-white transition hover:bg-ink-800"
                  >
                    Sign in with Email
                    <ArrowRight className="size-4" />
                  </Link>
                </div>

                {oauthError && (
                  <p className="mx-auto mt-4 max-w-md rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-800">
                    {oauthError}
                  </p>
                )}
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
                  <div className="mx-auto mt-6 inline-flex items-center gap-3 rounded-2xl border border-ink-950/10 bg-white px-5 py-3 shadow-xs">
                    <div className="text-left">
                      <p className="font-mono text-[0.6rem] tracking-widest text-ink-500 uppercase">
                        Your Referral Code
                      </p>
                      <p className="font-mono text-lg font-bold tracking-wider text-ink-950">
                        {profile.referral_code}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={copyCode}
                      className="grid size-9 place-items-center rounded-xl border border-ink-950/10 text-ink-700 transition hover:bg-mist-100"
                      aria-label="Copy referral code"
                    >
                      {copied ? <Check className="size-4 text-emerald-600" /> : <Copy className="size-4" />}
                    </button>
                  </div>
                )}

                <div className="mt-7">
                  <Link
                    to="/dashboard/ambassador"
                    className="inline-flex h-12 items-center gap-2 rounded-full bg-brand px-7 text-sm font-semibold text-white shadow-glow transition hover:opacity-95"
                  >
                    Open Ambassador Dashboard
                    <ArrowRight className="size-4" />
                  </Link>
                </div>
              </div>
            ) : showPending ? (
              <div className="py-8 text-center">
                <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-amber-500/10 text-amber-600 ring-1 ring-amber-500/20">
                  <Clock className="size-7" />
                </span>
                <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-3 py-1 font-mono text-[0.68rem] font-semibold tracking-wider text-amber-700 uppercase">
                  Status: Pending Review
                </span>
                <h3 className="mt-3 font-display text-2xl font-semibold text-ink-950">
                  Application Under Review
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-600">
                  Your application for <strong>{existingApp.college}</strong> ({existingApp.year})
                  has been received and is pending review by our admin team. Once approved, your
                  unique referral code and Ambassador Dashboard will unlock automatically.
                </p>
              </div>
            ) : showRejected ? (
              <div className="py-8 text-center">
                <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-rose-500/10 text-rose-600 ring-1 ring-rose-500/20">
                  <XCircle className="size-7" />
                </span>
                <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-rose-500/10 px-3 py-1 font-mono text-[0.68rem] font-semibold tracking-wider text-rose-700 uppercase">
                  Status: Not Approved
                </span>
                <h3 className="mt-3 font-display text-2xl font-semibold text-ink-950">
                  Application Not Selected This Time
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-600">
                  You can stay active as a GigTrix member and submit an updated application whenever
                  you&apos;re ready.
                </p>
                <Button variant="dark" className="mt-6" onClick={() => setReapplying(true)}>
                  Apply Again
                </Button>
              </div>
            ) : (
              <form onSubmit={onSubmit} noValidate className="space-y-5">
                <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs text-emerald-800">
                  <CircleCheck className="size-4 shrink-0" />
                  <span>
                    Signed in as <strong>{user.email}</strong>
                  </span>
                </div>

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
                      Email Address *
                    </label>
                    <input
                      id="amb-email"
                      type="email"
                      value={form.email}
                      onChange={(e) => set('email', e.target.value)}
                      placeholder="you@college.edu"
                      className={cn(inputCls, errors.email ? 'border-rose-400' : 'border-ink-950/10')}
                    />
                    {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="amb-wa" className="mb-1.5 block text-xs font-semibold text-ink-700">
                      Phone / WhatsApp Number *
                    </label>
                    <input
                      id="amb-wa"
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
                      placeholder="e.g. Jaipur, Bengaluru"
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
                      placeholder="Your institution name"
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
                      placeholder="B.Tech CSE, 2nd Year"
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
                  className="w-full"
                >
                  {status === 'submitting' ? (
                    <>
                      <LoaderCircle className="size-4 animate-spin" />
                      Submitting Application...
                    </>
                  ) : (
                    <>
                      Submit Application
                      <Send className="size-4" />
                    </>
                  )}
                </Button>
              </form>
            )}
          </div>
        </div>
      </Container>
    </section>
  )
}
