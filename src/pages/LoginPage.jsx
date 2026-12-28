import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowRight,
  Award,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { isSupabaseConfigured } from '../lib/supabase'
import { cn } from '../lib/cn'
import { Logo } from '../components/ui/Logo'
import { Button } from '../components/ui/Button'

function roleHome(role) {
  if (role === 'admin') return '/dashboard/admin'
  return '/dashboard/student'
}

export function LoginPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { signIn, signUp, demoSignInAsRole, profile } = useAuth()

  const refFromUrl = params.get('ref') || ''
  const [mode, setMode] = useState(refFromUrl ? 'signup' : 'signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [college, setCollege] = useState('')
  const [year, setYear] = useState('2nd Year')
  const [whatsapp, setWhatsapp] = useState('')
  const [referredBy, setReferredBy] = useState(refFromUrl)
  const [showPw, setShowPw] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')

  useEffect(() => {
    if (profile?.role) {
      navigate(roleHome(profile.role), { replace: true })
    }
  }, [profile, navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setInfo('')
    setSubmitting(true)
    try {
      if (mode === 'signin') {
        const res = await signIn({ email, password })
        navigate(roleHome(res.profile?.role), { replace: true })
      } else {
        const res = await signUp({ email, password, fullName, college, year, whatsapp: whatsapp.trim(), referredBy })
        if (res.needsConfirmation) {
          setInfo('Account created! Please check your email inbox to confirm your address before signing in.')
          setMode('signin')
        } else {
          navigate(roleHome(res.profile?.role), { replace: true })
        }
      }
    } catch (err) {
      setError(err?.message || 'Authentication failed. Please check your credentials.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDemoLogin = async (role) => {
    setError('')
    setSubmitting(true)
    try {
      const p = await demoSignInAsRole(role)
      navigate(roleHome(p.role), { replace: true })
    } catch (err) {
      setError(err?.message || 'Could not start demo session.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-ink-950 pt-16 text-white lg:pt-20">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-grid mask-radial opacity-35" />
      <div aria-hidden className="pointer-events-none absolute -top-28 right-[-8rem] size-[32rem] rounded-full bg-electric-500/15 blur-[130px]" />
      <div aria-hidden className="pointer-events-none absolute bottom-0 left-[-10rem] size-[30rem] rounded-full bg-plasma-500/10 blur-[130px]" />

      <div className="relative mx-auto flex min-h-[calc(100vh-5rem)] max-w-6xl items-center px-4 py-12 sm:px-8">
        <div className="grid w-full items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left editorial / role showcase */}
          <div className="hidden lg:col-span-6 lg:block">
            <Link to="/" className="inline-flex">
              <Logo markClassName="size-10" />
            </Link>
            <h1 className="mt-7 font-display text-4xl leading-[1.08] font-semibold tracking-[-0.03em] text-white xl:text-5xl">
              One Portal for <span className="text-gradient">Students, Ambassadors</span> &amp; Admins
            </h1>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-ink-300">
              Track referrals with QR codes, submit weekly task proofs, discover curated internships &amp; hackathons, issue certificates, and export college-wise reports.
            </p>

            <div className="mt-8 space-y-3">
              {[
                {
                  icon: Award,
                  title: 'Ambassador Dashboard',
                  text: 'Referral link & QR, verified stats, weekly tasks, proof uploads, rewards & certificates.',
                },
                {
                  icon: GraduationCap,
                  title: 'Student Dashboard',
                  text: 'Profile, skills & projects, search & save internships, hackathons, scholarships & badges.',
                },
                {
                  icon: ShieldCheck,
                  title: 'Admin Command Center',
                  text: 'Approve applications, verify proofs, detect duplicate referrals, issue certificates & export Excel.',
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="flex items-start gap-3.5 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4 backdrop-blur"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-electric-500/10 text-electric-300 ring-1 ring-electric-400/20">
                    <item.icon className="size-5" />
                  </span>
                  <div>
                    <p className="font-display text-sm font-semibold text-white">{item.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-ink-400">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right auth card */}
          <div className="lg:col-span-6">
            <div className="mx-auto max-w-md rounded-3xl border border-white/[0.09] bg-ink-900/90 p-6 shadow-glow-lg backdrop-blur-xl sm:p-8">
              {/* Tab switcher */}
              <div className="grid grid-cols-2 rounded-2xl border border-white/[0.08] bg-ink-950/70 p-1">
                <button
                  type="button"
                  onClick={() => {
                    setMode('signin')
                    setError('')
                  }}
                  className={cn(
                    'rounded-xl py-2.5 text-sm font-medium transition-all',
                    mode === 'signin' ? 'bg-brand text-white shadow-glow' : 'text-ink-400 hover:text-white',
                  )}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup')
                    setError('')
                  }}
                  className={cn(
                    'rounded-xl py-2.5 text-sm font-medium transition-all',
                    mode === 'signup' ? 'bg-brand text-white shadow-glow' : 'text-ink-400 hover:text-white',
                  )}
                >
                  Create Account
                </button>
              </div>

              {error && (
                <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
                  <AlertCircle className="mt-0.5 size-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}
              {info && (
                <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
                  <span>{info}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                {mode === 'signup' && (
                  <>
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-ink-300">Full Name</label>
                      <div className="relative">
                        <User className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-500" />
                        <input
                          required
                          type="text"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="e.g. Aarav Sharma"
                          className="w-full rounded-xl border border-white/10 bg-ink-950/70 py-2.5 pr-3.5 pl-10 text-sm text-white placeholder:text-ink-500 focus:border-electric-400 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="mb-1.5 block text-xs font-medium text-ink-300">College</label>
                        <input
                          required
                          type="text"
                          value={college}
                          onChange={(e) => setCollege(e.target.value)}
                          placeholder="DTU Delhi"
                          className="w-full rounded-xl border border-white/10 bg-ink-950/70 px-3.5 py-2.5 text-sm text-white placeholder:text-ink-500 focus:border-electric-400 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs font-medium text-ink-300">Year</label>
                        <select
                          value={year}
                          onChange={(e) => setYear(e.target.value)}
                          className="w-full rounded-xl border border-white/10 bg-ink-950/70 px-3 py-2.5 text-sm text-white focus:border-electric-400 focus:outline-none"
                        >
                          <option value="1st Year">1st Year</option>
                          <option value="2nd Year">2nd Year</option>
                          <option value="3rd Year">3rd Year</option>
                          <option value="4th Year">4th Year</option>
                          <option value="Postgraduate">Postgraduate</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-ink-300">
                        WhatsApp Number
                      </label>
                      <input
                        required
                        type="tel"
                        value={whatsapp}
                        onChange={(e) => setWhatsapp(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full rounded-xl border border-white/10 bg-ink-950/70 px-3.5 py-2.5 text-sm text-white placeholder:text-ink-500 focus:border-electric-400 focus:outline-none"
                      />
                    </div>
                  </>
                )}

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-ink-300">Email Address</label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-500" />
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@college.edu"
                      className="w-full rounded-xl border border-white/10 bg-ink-950/70 py-2.5 pr-3.5 pl-10 text-sm text-white placeholder:text-ink-500 focus:border-electric-400 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-ink-300">Password</label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-500" />
                    <input
                      required
                      type={showPw ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      minLength={6}
                      className="w-full rounded-xl border border-white/10 bg-ink-950/70 py-2.5 pr-10 pl-10 text-sm text-white placeholder:text-ink-500 focus:border-electric-400 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw((v) => !v)}
                      aria-label={showPw ? 'Hide password' : 'Show password'}
                      className="absolute top-1/2 right-3 -translate-y-1/2 text-ink-400 hover:text-white"
                    >
                      {showPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                </div>

                {mode === 'signup' && (
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-ink-300">
                      Referral Code <span className="text-ink-500">(optional)</span>
                    </label>
                    <input
                      type="text"
                      value={referredBy}
                      onChange={(e) => setReferredBy(e.target.value.toUpperCase())}
                      placeholder="e.g. GT-ARJUN26"
                      className="w-full rounded-xl border border-white/10 bg-ink-950/70 px-3.5 py-2.5 font-mono text-sm text-white uppercase placeholder:text-ink-500 focus:border-electric-400 focus:outline-none"
                    />
                  </div>
                )}

                <Button type="submit" size="lg" disabled={submitting} className="w-full">
                  {submitting
                    ? 'Please wait...'
                    : mode === 'signin'
                      ? 'Sign In to Dashboard'
                      : 'Create Account'}
                  <ArrowRight className="size-4" />
                </Button>
              </form>

              {/* Quick Demo Switcher */}
              {!isSupabaseConfigured && (
                <div className="mt-6 border-t border-white/[0.08] pt-5">
                  <p className="mb-3 flex items-center justify-center gap-1.5 text-[0.7rem] font-medium tracking-wider text-ink-400 uppercase">
                    <Sparkles className="size-3.5 text-electric-400" /> Quick Demo Access
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => handleDemoLogin('ambassador')}
                      disabled={submitting}
                      className="flex flex-col items-center gap-1 rounded-xl border border-electric-400/25 bg-electric-500/10 px-2 py-2.5 text-xs font-medium text-electric-200 transition hover:bg-electric-500/20"
                    >
                      <Award className="size-4 text-electric-400" />
                      Ambassador
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDemoLogin('student')}
                      disabled={submitting}
                      className="flex flex-col items-center gap-1 rounded-xl border border-sky-400/25 bg-sky-500/10 px-2 py-2.5 text-xs font-medium text-sky-200 transition hover:bg-sky-500/20"
                    >
                      <GraduationCap className="size-4 text-sky-400" />
                      Student
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDemoLogin('admin')}
                      disabled={submitting}
                      className="flex flex-col items-center gap-1 rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-2 py-2.5 text-xs font-medium text-emerald-200 transition hover:bg-emerald-500/20"
                    >
                      <ShieldCheck className="size-4 text-emerald-400" />
                      Admin
                    </button>
                  </div>
                  <p className="mt-3 text-center text-[0.68rem] leading-relaxed text-ink-500">
                    Add <code className="text-ink-300">VITE_SUPABASE_URL</code> &amp;{' '}
                    <code className="text-ink-300">VITE_SUPABASE_ANON_KEY</code> in <code className="text-ink-300">.env</code> to connect live Supabase.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
