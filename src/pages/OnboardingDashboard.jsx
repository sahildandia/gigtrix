import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertTriangle,
  ArrowLeft,
  BadgeCheck,
  Check,
  CircleAlert,
  CircleCheck,
  Clock,
  ExternalLink,
  ImagePlus,
  LoaderCircle,
  Lock,
  LogIn,
  LogOut,
  Megaphone,
  Send,
  Trash2,
  Trophy,
  X,
  XCircle,
} from 'lucide-react'
import { ambassador } from '../data/content'
import { site } from '../data/site'
import { useAuth } from '../context/AuthContext'
import { uploadAsset } from '../lib/dataService'
import { expireOverdueApplications, getDeadlineStatus } from '../lib/onboardingDeadline'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import { cn } from '../lib/cn'
import { Button } from '../components/ui/Button'
import { Container } from '../components/ui/Container'
import { Logo } from '../components/ui/Logo'
import { SocialIcon } from '../components/ui/SocialIcon'

const inputCls =
  'w-full rounded-xl border border-white/10 bg-ink-950/70 px-4 py-3 text-sm text-white placeholder:text-ink-500 outline-none transition focus:border-electric-400 focus:ring-2 focus:ring-electric-500/25'

const socialHref = (icon) => site.socials.find((s) => s.icon === icon)?.href || '#'

const socialTasks = [
  {
    id: 3,
    key: 'task3_proof',
    col: 'task3_proof_url',
    icon: 'linkedin',
    badge: 'Onboarding Task 03',
    title: 'Follow GigTrix on LinkedIn',
    desc: 'Follow the official GigTrix LinkedIn page to stay updated on opportunities, hackathons, and announcements. Upload a screenshot showing you are following.',
    btnLabel: 'Follow on LinkedIn',
    href: socialHref('linkedin'),
    accent: 'from-[#0A66C2] to-electric-500',
  },
  {
    id: 4,
    key: 'task4_proof',
    col: 'task4_proof_url',
    icon: 'instagram',
    badge: 'Onboarding Task 04',
    title: 'Follow GigTrix on Instagram',
    desc: 'Follow @officialgigtrix on Instagram for event reels, updates, and campus highlights. Upload a screenshot showing you are following.',
    btnLabel: 'Follow on Instagram',
    href: socialHref('instagram'),
    accent: 'from-fuchsia-500 to-amber-500',
  },
  {
    id: 5,
    key: 'task5_proof',
    col: 'task5_proof_url',
    icon: 'whatsapp',
    badge: 'Onboarding Task 05',
    title: 'Join GigTrix WhatsApp Community',
    desc: 'Join the official GigTrix WhatsApp community group to receive instant updates and connect with fellow members. Upload a screenshot after joining.',
    btnLabel: 'Join WhatsApp Community',
    href: site.joinCommunityUrl || socialHref('whatsapp'),
    accent: 'from-emerald-500 to-teal-500',
  },
]

function ProofUploader({ label, preview, fileName, error, onPick, onClear }) {
  return (
    <div>
      {label && <span className="mb-1.5 block text-xs font-semibold text-ink-300">{label}</span>}
      {preview ? (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-2">
          <img
            src={preview}
            alt="Proof screenshot preview"
            className="size-12 shrink-0 rounded-lg object-cover ring-1 ring-white/10"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-white">{fileName || 'Proof uploaded'}</p>
            <p className="text-[0.68rem] text-emerald-300">Ready for review</p>
          </div>
          <button
            type="button"
            onClick={onClear}
            className="grid size-8 shrink-0 place-items-center rounded-lg text-ink-300 transition hover:bg-rose-500/20 hover:text-rose-200"
            aria-label="Remove screenshot"
          >
            <Trash2 className="size-4" />
          </button>
        </div>
      ) : (
        <label
          className={cn(
            'flex h-[46px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed bg-ink-950/60 px-3 text-xs font-medium text-ink-300 transition hover:border-electric-400 hover:text-white',
            error ? 'border-rose-400/70 text-rose-200' : 'border-white/20',
          )}
        >
          <ImagePlus className="size-4" /> Upload Screenshot (max 5 MB)
          <input type="file" accept="image/*" className="sr-only" onChange={onPick} />
        </label>
      )}
      {error && <p className="mt-1 text-xs text-rose-300">{error}</p>}
    </div>
  )
}

export function OnboardingDashboard() {
  const { user, profile, loading: authLoading, signOut } = useAuth()

  // Login state
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPass, setLoginPass] = useState('')
  const [loginErr, setLoginErr] = useState('')
  const [loggingIn, setLoggingIn] = useState(false)

  // Application state
  const [app, setApp] = useState(null)
  const [loadingApp, setLoadingApp] = useState(false)

  // Text inputs
  const [unstopRef, setUnstopRef] = useState('')
  const [eventPostUrl, setEventPostUrl] = useState('')

  // Proof files & previews indexed by task number (1..5)
  const [files, setFiles] = useState({})
  const [previews, setPreviews] = useState({})

  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // idle | submitting | saved | error
  const [serverError, setServerError] = useState('')
  const [nowMs, setNowMs] = useState(() => Date.now())
  const [showDeadlinePopup, setShowDeadlinePopup] = useState(false)
  const [popupDismissed, setPopupDismissed] = useState(false)

  // Live countdown ticker (every 60s)
  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 60_000)
    return () => clearInterval(id)
  }, [])

  // Close popup on Escape & lock scroll while visible
  useEffect(() => {
    if (!showDeadlinePopup) return
    document.body.style.overflow = 'hidden'
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setShowDeadlinePopup(false)
        setPopupDismissed(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [showDeadlinePopup])

  // Load current user's latest ambassador application (auto-expiring overdue rows first)
  useEffect(() => {
    if (!user || !isSupabaseConfigured || !supabase) {
      setApp(null)
      return
    }
    let cancelled = false
    setLoadingApp(true)
    ;(async () => {
      await expireOverdueApplications()
      const { data } = await supabase
        .from('ambassador_applications')
        .select('*')
        .or(`user_id.eq.${user.id},email.eq.${user.email}`)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle()

      if (cancelled) return
      if (data) {
        setApp(data)
        setUnstopRef(data.unstop_referral_id || '')
        setEventPostUrl(data.event_post_url || '')
        setPreviews({
          1: data.task1_proof_url || '',
          2: data.task2_proof_url || '',
          3: data.task3_proof_url || '',
          4: data.task4_proof_url || '',
          5: data.task5_proof_url || '',
        })
      }
      setLoadingApp(false)
    })()
    return () => {
      cancelled = true
    }
  }, [user, status])

  // Show the 5-day deadline warning popup once per login/session when tasks are still pending
  useEffect(() => {
    if (!app || popupDismissed) return
    const submittedAll = Boolean(
      app.task1_proof_url &&
        app.task2_proof_url &&
        app.task3_proof_url &&
        app.task4_proof_url &&
        app.task5_proof_url,
    )
    const info = getDeadlineStatus(app, nowMs)
    if (app.status === 'pending' && !submittedAll && !info.expired) {
      setShowDeadlinePopup(true)
    }
  }, [app, popupDismissed, nowMs])

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoginErr('')
    if (!isSupabaseConfigured || !supabase) {
      setLoginErr('Supabase is not configured yet.')
      return
    }
    setLoggingIn(true)
    const { error } = await supabase.auth.signInWithPassword({
      email: loginEmail.trim(),
      password: loginPass,
    })
    setLoggingIn(false)
    if (error) {
      setLoginErr(error.message || 'Invalid email or password.')
    }
  }

  const handleProofPick = (num, e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    const key = `task${num}_proof`
    if (!file.type.startsWith('image/')) {
      setErrors((p) => ({ ...p, [key]: 'Please upload an image screenshot (PNG, JPG, or WEBP).' }))
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrors((p) => ({ ...p, [key]: 'Screenshot must be smaller than 5 MB.' }))
      return
    }
    const url = URL.createObjectURL(file)
    setPreviews((p) => {
      if (p[num]?.startsWith('blob:')) URL.revokeObjectURL(p[num])
      return { ...p, [num]: url }
    })
    setFiles((p) => ({ ...p, [num]: file }))
    setErrors((p) => {
      const next = { ...p }
      delete next[key]
      return next
    })
  }

  const clearProof = (num) => {
    setPreviews((p) => {
      if (p[num]?.startsWith('blob:')) URL.revokeObjectURL(p[num])
      return { ...p, [num]: '' }
    })
    setFiles((p) => {
      const next = { ...p }
      delete next[num]
      return next
    })
  }

  const handleSubmitTasks = async (e) => {
    e.preventDefault()
    const err = {}
    if (!unstopRef.trim()) err.unstop_referral_id = 'Enter your Unstop referral ID or link.'
    if (!files[1] && !app?.task1_proof_url) {
      err.task1_proof = 'Upload a screenshot showing your 10+ Unstop quiz referrals.'
    }
    if (!eventPostUrl.trim()) {
      err.event_post_url = 'Paste your Instagram event post link.'
    } else if (!/^https?:\/\/\S+$/i.test(eventPostUrl.trim())) {
      err.event_post_url = 'Enter a valid URL starting with https://'
    }
    if (!files[2] && !app?.task2_proof_url) {
      err.task2_proof = 'Upload a screenshot of your Instagram post tagging @officialgigtrix.'
    }
    if (!files[3] && !app?.task3_proof_url) {
      err.task3_proof = 'Upload a screenshot showing you followed GigTrix on LinkedIn.'
    }
    if (!files[4] && !app?.task4_proof_url) {
      err.task4_proof = 'Upload a screenshot showing you followed GigTrix on Instagram.'
    }
    if (!files[5] && !app?.task5_proof_url) {
      err.task5_proof = 'Upload a screenshot showing you joined the GigTrix WhatsApp community.'
    }
    setErrors(err)
    if (Object.keys(err).length > 0) return

    if (!app?.id) {
      setServerError('No ambassador application found for this account.')
      setStatus('error')
      return
    }

    const currentDeadline = getDeadlineStatus(app, Date.now())
    if (currentDeadline.expired && !allSubmitted) {
      await expireOverdueApplications()
      setServerError('Your 5-day onboarding deadline has expired and your application was automatically rejected.')
      setStatus('error')
      return
    }

    setStatus('submitting')
    setServerError('')

    try {
      const folder = `${user.id}/onboarding`
      const uploaded = {}
      await Promise.all(
        [1, 2, 3, 4, 5].map(async (num) => {
          const col = `task${num}_proof_url`
          uploaded[col] = files[num]
            ? await uploadAsset('proofs', `${folder}-t${num}`, files[num])
            : app[col] || ''
        }),
      )

      const { data, error } = await supabase
        .from('ambassador_applications')
        .update({
          user_id: user.id,
          unstop_referral_id: unstopRef.trim(),
          event_post_url: eventPostUrl.trim(),
          ...uploaded,
          onboarding_submitted_at: new Date().toISOString(),
        })
        .eq('id', app.id)
        .select('*')
        .single()

      if (error) throw error

      setApp(data)
      setFiles({})
      setStatus('saved')
    } catch (errObj) {
      setServerError(errObj?.message || 'Could not submit onboarding tasks. Please try again.')
      setStatus('error')
    }
  }

  const doneFlags = [
    Boolean((files[1] || previews[1]) && unstopRef.trim()),
    Boolean((files[2] || previews[2]) && eventPostUrl.trim()),
    Boolean(files[3] || previews[3]),
    Boolean(files[4] || previews[4]),
    Boolean(files[5] || previews[5]),
  ]
  const completedCount = doneFlags.filter(Boolean).length
  const allSubmitted = Boolean(
    app?.task1_proof_url &&
      app?.task2_proof_url &&
      app?.task3_proof_url &&
      app?.task4_proof_url &&
      app?.task5_proof_url,
  )
  const deadlineInfo = getDeadlineStatus(app, nowMs)
  const isRejectedOrExpired = Boolean(
    app && (app.status === 'rejected' || (app.status === 'pending' && !allSubmitted && deadlineInfo.expired)),
  )

  return (
    <div className="min-h-screen bg-ink-950 text-white">
      <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-ink-950/80 backdrop-blur-xl">
        <Container className="flex h-16 items-center justify-between gap-4">
          <Link to="/" className="shrink-0">
            <Logo markClassName="size-8" />
          </Link>
          <div className="flex items-center gap-2.5">
            <Link
              to="/ambassador"
              className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-ink-300 transition hover:text-white sm:inline-flex"
            >
              <ArrowLeft className="size-3.5" /> Ambassador Page
            </Link>
            {user && (
              <button
                type="button"
                onClick={signOut}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-ink-300 transition hover:border-rose-400/40 hover:text-white"
              >
                <LogOut className="size-3.5" /> Sign out
              </button>
            )}
          </div>
        </Container>
      </header>

      <main className="relative overflow-hidden py-12 sm:py-16">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-grid mask-radial opacity-40" />
        <div aria-hidden className="pointer-events-none absolute -top-24 left-1/2 size-[32rem] -translate-x-1/2 rounded-full bg-electric-600/20 blur-[130px]" />

        <Container className="relative max-w-4xl">
          {authLoading || loadingApp ? (
            <div className="flex items-center justify-center py-24 text-ink-300">
              <LoaderCircle className="mr-2.5 size-5 animate-spin text-electric-400" />
              Loading your onboarding dashboard...
            </div>
          ) : !user ? (
            <div className="mx-auto max-w-md rounded-3xl border border-white/10 bg-ink-900/90 p-7 shadow-2xl sm:p-9">
              <span className="grid size-12 place-items-center rounded-2xl bg-brand shadow-glow">
                <Lock className="size-5 text-white" />
              </span>
              <h1 className="mt-5 font-display text-2xl font-bold text-white">
                Onboarding Dashboard Login
              </h1>
              <p className="mt-2 text-sm text-ink-300">
                Sign in with the Gmail ID and auto-generated password you received after submitting
                your Campus Ambassador application.
              </p>

              <form onSubmit={handleLogin} className="mt-6 space-y-4">
                <div>
                  <label htmlFor="onb-email" className="mb-1.5 block text-xs font-medium text-ink-300">
                    Email (Gmail ID)
                  </label>
                  <input
                    id="onb-email"
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="you@gmail.com"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label htmlFor="onb-pass" className="mb-1.5 block text-xs font-medium text-ink-300">
                    Password
                  </label>
                  <input
                    id="onb-pass"
                    type="password"
                    required
                    value={loginPass}
                    onChange={(e) => setLoginPass(e.target.value)}
                    placeholder="Your auto-generated password"
                    className={inputCls}
                  />
                </div>
                {loginErr && (
                  <p className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
                    {loginErr}
                  </p>
                )}
                <Button type="submit" size="lg" disabled={loggingIn} className="w-full">
                  {loggingIn ? (
                    <>
                      <LoaderCircle className="size-4 animate-spin" /> Signing in...
                    </>
                  ) : (
                    <>
                      <LogIn className="size-4" /> Open Onboarding Tasks
                    </>
                  )}
                </Button>
              </form>

              <p className="mt-5 text-center text-xs text-ink-400">
                Haven&apos;t applied yet?{' '}
                <Link to="/ambassador#apply" className="text-electric-300 underline underline-offset-4 hover:text-white">
                  Submit your application
                </Link>
              </p>
            </div>
          ) : !app ? (
            <div className="mx-auto max-w-lg rounded-3xl border border-white/10 bg-ink-900/90 p-8 text-center">
              <h1 className="font-display text-2xl font-bold text-white">No Application Found</h1>
              <p className="mt-2 text-sm text-ink-300">
                We couldn&apos;t find a Campus Ambassador application linked to <strong>{user.email}</strong>.
              </p>
              <Link to="/ambassador#apply" className="mt-6 inline-block">
                <Button size="lg">Apply for Ambassador</Button>
              </Link>
            </div>
          ) : isRejectedOrExpired ? (
            <div className="mx-auto max-w-lg rounded-3xl border border-rose-400/30 bg-ink-900/90 p-8 text-center shadow-2xl sm:p-10">
              <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-rose-500/15 text-rose-400 ring-1 ring-rose-400/30">
                <XCircle className="size-7" />
              </span>
              <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 px-3 py-1 font-mono text-[0.68rem] font-semibold tracking-wider text-rose-300 uppercase">
                Application Rejected
              </span>
              <h1 className="mt-3 font-display text-2xl font-bold text-white">
                Onboarding Deadline Missed
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-ink-300">
                {app.rejection_reason ||
                  'Your 5-day onboarding window expired before all 5 tasks were submitted.'}
              </p>
              {deadlineInfo.formattedDate && (
                <p className="mt-3 font-mono text-xs text-ink-500">
                  Deadline was: {deadlineInfo.formattedDate}
                </p>
              )}
              <Link to="/ambassador#apply" className="mt-7 inline-block">
                <Button size="lg">Re-Apply for Ambassador →</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Welcome & Progress */}
              <div className="glass rounded-3xl p-6 sm:p-8">
                {app.status === 'pending' && !allSubmitted && !deadlineInfo.expired && (
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-400/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200 sm:text-sm">
                    <div className="flex items-center gap-2.5">
                      <AlertTriangle className="size-4 shrink-0 text-amber-400" />
                      <span>
                        <strong>{deadlineInfo.label}</strong> to complete all 5 tasks (by{' '}
                        {deadlineInfo.formattedDate}) — otherwise your form will be automatically
                        rejected.
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowDeadlinePopup(true)}
                      className="shrink-0 rounded-full border border-amber-400/35 bg-amber-500/15 px-3 py-1 text-[0.7rem] font-semibold text-amber-200 transition hover:bg-amber-500/25"
                    >
                      View Notice
                    </button>
                  </div>
                )}

                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <p className="font-mono text-[0.68rem] font-semibold tracking-[0.18em] text-electric-300 uppercase">
                      {ambassador.cohortLabel} · Onboarding Portal
                    </p>
                    <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                      Welcome, {app.full_name || profile?.full_name || 'Applicant'}
                    </h1>
                    <p className="mt-1 text-sm text-ink-300">
                      Complete all 5 onboarding tasks below and upload screenshots so our team can
                      verify and approve your Campus Ambassador role.
                    </p>
                  </div>
                  <span
                    className={cn(
                      'inline-flex shrink-0 items-center gap-2 self-start rounded-full px-3.5 py-1.5 font-mono text-[0.7rem] font-semibold uppercase sm:self-center',
                      app.status === 'approved'
                        ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/30'
                        : allSubmitted
                          ? 'bg-electric-500/15 text-electric-300 ring-1 ring-electric-400/30'
                          : 'bg-amber-500/15 text-amber-300 ring-1 ring-amber-400/30',
                    )}
                  >
                    {app.status === 'approved' ? (
                      <>
                        <BadgeCheck className="size-4" /> Approved
                      </>
                    ) : allSubmitted ? (
                      <>
                        <Clock className="size-4" /> Proofs Under Review
                      </>
                    ) : (
                      <>
                        <Clock className="size-4" /> {completedCount}/5 Tasks Ready
                      </>
                    )}
                  </span>
                </div>

                <div className="mt-6">
                  <div className="mb-2 flex justify-between text-xs text-ink-400">
                    <span>Onboarding Progress</span>
                    <span className="font-mono text-white">
                      {allSubmitted ? '5 / 5 Submitted' : `${completedCount} / 5 Ready`}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-white/[0.08]">
                    <div
                      className="h-full rounded-full bg-brand transition-all duration-500"
                      style={{ width: `${(completedCount / 5) * 100}%` }}
                    />
                  </div>
                </div>

                {app.status === 'approved' && (
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
                    <span>🎉 Congratulations! You are officially verified as a GigTrix Campus Ambassador.</span>
                    <Link
                      to="/dashboard/ambassador"
                      className="rounded-full bg-emerald-500 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-400"
                    >
                      Open Ambassador Dashboard →
                    </Link>
                  </div>
                )}
              </div>

              <form onSubmit={handleSubmitTasks} className="space-y-5">
                {/* Task 1 */}
                <section className="glass rounded-3xl p-6 sm:p-7">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3.5">
                      <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand shadow-glow">
                        <Trophy className="size-5 text-white" />
                      </span>
                      <div>
                        <p className="font-mono text-[0.65rem] font-semibold tracking-[0.18em] text-electric-300 uppercase">
                          Onboarding Task 01
                        </p>
                        <h2 className="mt-0.5 font-display text-lg font-bold text-white sm:text-xl">
                          Refer {ambassador.onboardingTasks?.quizReferralsTarget || 10} Members on Unstop Quiz
                        </h2>
                        <p className="mt-1.5 text-sm leading-relaxed text-ink-300">
                          Share the GigTrix Unstop quiz using your referral ID and invite at least{' '}
                          <strong className="text-white">
                            {ambassador.onboardingTasks?.quizReferralsTarget || 10} members
                          </strong>
                          . Upload a clear screenshot showing your referral count.
                        </p>
                      </div>
                    </div>
                    {ambassador.unstopQuizUrl && (
                      <a
                        href={ambassador.unstopQuizUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-electric-500/15 px-3.5 py-2 text-xs font-semibold text-electric-300 ring-1 ring-electric-400/30 transition hover:bg-electric-500/25"
                      >
                        Open Unstop Quiz <ExternalLink className="size-3.5" />
                      </a>
                    )}
                  </div>

                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="t1-ref" className="mb-1.5 block text-xs font-semibold text-ink-300">
                        Your Unstop Referral ID / Link *
                      </label>
                      <input
                        id="t1-ref"
                        type="text"
                        value={unstopRef}
                        onChange={(e) => {
                          setUnstopRef(e.target.value)
                          if (errors.unstop_referral_id) {
                            setErrors((p) => {
                              const n = { ...p }
                              delete n.unstop_referral_id
                              return n
                            })
                          }
                        }}
                        placeholder="e.g. your Unstop referral code or URL"
                        className={cn(inputCls, errors.unstop_referral_id && 'border-rose-400/60')}
                      />
                      {errors.unstop_referral_id && (
                        <p className="mt-1 text-xs text-rose-300">{errors.unstop_referral_id}</p>
                      )}
                    </div>
                    <ProofUploader
                      label="Proof Screenshot (10+ Referrals) *"
                      preview={previews[1]}
                      fileName={files[1]?.name}
                      error={errors.task1_proof}
                      onPick={(e) => handleProofPick(1, e)}
                      onClear={() => clearProof(1)}
                    />
                  </div>
                </section>

                {/* Task 2: Event Post on Instagram & Tag GigTrix */}
                <section className="glass rounded-3xl p-6 sm:p-7">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3.5">
                      <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-fuchsia-500 to-electric-500 shadow-glow">
                        <Megaphone className="size-5 text-white" />
                      </span>
                      <div>
                        <p className="font-mono text-[0.65rem] font-semibold tracking-[0.18em] text-plasma-300 uppercase">
                          Onboarding Task 02
                        </p>
                        <h2 className="mt-0.5 font-display text-lg font-bold text-white sm:text-xl">
                          Post Our Event on Instagram &amp; Tag GigTrix
                        </h2>
                        <p className="mt-1.5 text-sm leading-relaxed text-ink-300">
                          Create a post or reel about our upcoming GigTrix event, upload it on
                          Instagram, and tag <strong className="text-white">@officialgigtrix</strong>.
                          Paste your post link and upload a clear screenshot showing the tag.
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {ambassador.unstopQuizUrl && (
                        <a
                          href={ambassador.unstopQuizUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-electric-500/15 px-3.5 py-2 text-xs font-semibold text-electric-300 ring-1 ring-electric-400/30 transition hover:bg-electric-500/25"
                        >
                          View Event <ExternalLink className="size-3.5" />
                        </a>
                      )}
                      <a
                        href={socialHref('instagram')}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-2 text-xs font-semibold text-white transition hover:border-electric-400/50 hover:bg-white/[0.12]"
                      >
                        Tag @officialgigtrix <ExternalLink className="size-3.5" />
                      </a>
                    </div>
                  </div>

                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="t2-post-url" className="mb-1.5 block text-xs font-semibold text-ink-300">
                        Instagram Post / Reel Link *
                      </label>
                      <input
                        id="t2-post-url"
                        type="url"
                        value={eventPostUrl}
                        onChange={(e) => {
                          setEventPostUrl(e.target.value)
                          if (errors.event_post_url) {
                            setErrors((p) => {
                              const n = { ...p }
                              delete n.event_post_url
                              return n
                            })
                          }
                        }}
                        placeholder="https://www.instagram.com/p/..."
                        className={cn(inputCls, errors.event_post_url && 'border-rose-400/60')}
                      />
                      {errors.event_post_url && (
                        <p className="mt-1 text-xs text-rose-300">{errors.event_post_url}</p>
                      )}
                    </div>
                    <ProofUploader
                      label="Proof Screenshot (Tagging @officialgigtrix) *"
                      preview={previews[2]}
                      fileName={files[2]?.name}
                      error={errors.task2_proof}
                      onPick={(e) => handleProofPick(2, e)}
                      onClear={() => clearProof(2)}
                    />
                  </div>
                </section>

                {/* Tasks 3, 4, 5: Social Follow & Community Join */}
                {socialTasks.map((t) => (
                  <section key={t.id} className="glass rounded-3xl p-6 sm:p-7">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="flex items-start gap-3.5">
                        <span
                          className={cn(
                            'grid size-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-white shadow-glow',
                            t.accent,
                          )}
                        >
                          <SocialIcon name={t.icon} className="size-5" />
                        </span>
                        <div>
                          <p className="font-mono text-[0.65rem] font-semibold tracking-[0.18em] text-electric-300 uppercase">
                            {t.badge}
                          </p>
                          <h2 className="mt-0.5 font-display text-lg font-bold text-white sm:text-xl">
                            {t.title}
                          </h2>
                          <p className="mt-1 max-w-xl text-sm leading-relaxed text-ink-300">
                            {t.desc}
                          </p>
                        </div>
                      </div>
                      <a
                        href={t.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-semibold text-white transition hover:border-electric-400/50 hover:bg-white/[0.12]"
                      >
                        {t.btnLabel} <ExternalLink className="size-3.5" />
                      </a>
                    </div>
                    <div className="mt-5 max-w-md">
                      <ProofUploader
                        label="Proof Screenshot *"
                        preview={previews[t.id]}
                        fileName={files[t.id]?.name}
                        error={errors[t.key]}
                        onPick={(e) => handleProofPick(t.id, e)}
                        onClear={() => clearProof(t.id)}
                      />
                    </div>
                  </section>
                ))}

                {status === 'saved' && (
                  <div className="flex items-start gap-3 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-4 text-sm text-emerald-200">
                    <CircleCheck className="mt-0.5 size-5 shrink-0 text-emerald-400" />
                    <p>
                      <strong>All 5 onboarding tasks submitted!</strong> Our admin team will verify
                      your proofs and approve your Campus Ambassador account soon.
                    </p>
                  </div>
                )}

                {status === 'error' && (
                  <div className="flex items-start gap-3 rounded-2xl border border-rose-400/30 bg-rose-500/10 p-4 text-sm text-rose-200">
                    <CircleAlert className="mt-0.5 size-5 shrink-0 text-rose-400" />
                    <p>{serverError}</p>
                  </div>
                )}

                <div className="flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-center">
                  <p className="inline-flex items-center gap-1.5 text-xs text-ink-400">
                    <Check className="size-3.5 text-emerald-400" />
                    You can update your proofs anytime until approved.
                  </p>
                  <Button type="submit" size="lg" disabled={status === 'submitting'}>
                    {status === 'submitting' ? (
                      <>
                        <LoaderCircle className="size-4 animate-spin" /> Uploading &amp; Submitting...
                      </>
                    ) : allSubmitted ? (
                      <>
                        <Send className="size-4" /> Update Submitted Proofs
                      </>
                    ) : (
                      <>
                        <Send className="size-4" /> Submit All 5 Onboarding Tasks
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </div>
          )}
        </Container>
      </main>

      {/* 5-Day Onboarding Deadline Popup Modal */}
      <AnimatePresence>
        {showDeadlinePopup && app && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-ink-950/80 p-4 backdrop-blur-sm"
            onClick={() => {
              setShowDeadlinePopup(false)
              setPopupDismissed(true)
            }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="deadline-popup-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 18 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md overflow-hidden rounded-3xl border border-amber-400/30 bg-ink-900 p-6 text-center shadow-2xl sm:p-8"
            >
              <button
                type="button"
                onClick={() => {
                  setShowDeadlinePopup(false)
                  setPopupDismissed(true)
                }}
                aria-label="Close deadline notice"
                className="absolute top-4 right-4 grid size-9 place-items-center rounded-full border border-white/10 text-ink-300 transition hover:bg-white/10 hover:text-white"
              >
                <X className="size-4" />
              </button>

              <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-amber-500/15 text-amber-400 ring-1 ring-amber-400/30">
                <AlertTriangle className="size-7" />
              </span>

              <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 font-mono text-[0.65rem] font-semibold tracking-wider text-amber-300 uppercase">
                Important · 5-Day Deadline
              </span>

              <h2
                id="deadline-popup-title"
                className="mt-3 font-display text-2xl font-bold text-white"
              >
                Complete All 5 Tasks Within 5 Days
              </h2>

              <div className="mt-5 rounded-2xl border border-amber-400/25 bg-ink-950/70 px-4 py-4">
                <p className="font-mono text-[0.65rem] tracking-widest text-ink-400 uppercase">
                  Time Remaining
                </p>
                <p className="mt-1 font-display text-3xl font-bold tracking-tight text-amber-300">
                  {deadlineInfo.label}
                </p>
                {deadlineInfo.formattedDate && (
                  <p className="mt-1 font-mono text-[0.7rem] text-ink-400">
                    Deadline: {deadlineInfo.formattedDate}
                  </p>
                )}
              </div>

              <p className="mt-4 text-sm leading-relaxed text-ink-300">
                If all 5 mandatory onboarding tasks are not submitted within 5 days of applying,
                your Campus Ambassador application will be{' '}
                <strong className="text-white">automatically rejected</strong>.
              </p>

              <Button
                size="lg"
                className="mt-6 w-full"
                onClick={() => {
                  setShowDeadlinePopup(false)
                  setPopupDismissed(true)
                }}
              >
                Got It — Start Tasks Now
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
