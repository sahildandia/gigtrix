import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowUpRight,
  Award,
  BadgeCheck,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock,
  FileBadge2,
  FileText,
  Flame,
  Gift,
  GraduationCap,
  HelpCircle,
  Lock,
  MessageSquare,
  Network,
  Rocket,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  Ticket,
  TrendingUp,
  Trophy,
  Users,
  Zap,
} from 'lucide-react'
import { ambassador } from '../data/content'
import { cn } from '../lib/cn'
import { AmbassadorForm } from '../components/ambassador/AmbassadorForm'
import { Button } from '../components/ui/Button'
import { Container } from '../components/ui/Container'
import { LogoMark } from '../components/ui/Logo'
import { Reveal, rise, stagger } from '../components/ui/Reveal'
import { SectionHeading } from '../components/ui/SectionHeading'
import { SpotlightCard } from '../components/ui/SpotlightCard'

const ICONS = {
  award: Award,
  badgeCheck: BadgeCheck,
  clock: Clock,
  fileBadge: FileBadge2,
  fileText: FileText,
  flame: Flame,
  gift: Gift,
  graduationCap: GraduationCap,
  messageSquare: MessageSquare,
  network: Network,
  rocket: Rocket,
  share2: Share2,
  sparkles: Sparkles,
  star: Star,
  ticket: Ticket,
  trendingUp: TrendingUp,
  trophy: Trophy,
  users: Users,
  zap: Zap,
}

function AmbassadorIcon({ name, className }) {
  const Comp = ICONS[name] || Sparkles
  return <Comp className={className} />
}

export function AmbassadorPage() {
  const [openFaq, setOpenFaq] = useState(0)
  const isOpen = ambassador.applicationsOpen

  const handleApply = () => {
    if (!isOpen) return
    if (ambassador.applyUrl) {
      window.open(ambassador.applyUrl, '_blank', 'noopener,noreferrer')
    } else {
      document.getElementById('apply')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <main className="overflow-x-clip bg-ink-950 pt-16 lg:pt-20">
      {/* ======================== HERO & PASS PREVIEW ======================== */}
      <section className="relative overflow-hidden bg-ink-950 py-12 text-white sm:py-20 lg:py-24">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-grid mask-radial opacity-40" />
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 right-[-10rem] size-[34rem] rounded-full bg-electric-500/15 blur-[130px]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute bottom-0 left-[-10rem] size-[28rem] rounded-full bg-plasma-500/10 blur-[130px]"
        />

        <Container className="relative">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-10">
            {/* Left column */}
            <div className="min-w-0 lg:col-span-7">
              <Reveal>
                <span
                  className={cn(
                    'inline-flex max-w-full items-center gap-2 rounded-full border px-3 py-1.5 font-mono text-[0.65rem] font-medium tracking-[0.1em] uppercase sm:px-3.5 sm:text-[0.7rem] sm:tracking-[0.14em]',
                    isOpen
                      ? 'border-electric-400/30 bg-electric-500/10 text-electric-300'
                      : 'border-amber-400/30 bg-amber-500/10 text-amber-300',
                  )}
                >
                  <span
                    className={cn(
                      'size-2 shrink-0 rounded-full',
                      isOpen ? 'animate-pulse bg-electric-400' : 'bg-amber-400',
                    )}
                  />
                  <span className="truncate">
                    {isOpen
                      ? `Applications Open • ${ambassador.cohortLabel}`
                      : 'Applications Paused • Next Cohort Soon'}
                  </span>
                </span>
              </Reveal>

              <Reveal delay={0.08}>
                <h1 className="mt-5 text-[1.9rem] leading-[1.08] font-semibold tracking-[-0.03em] text-white sm:mt-6 sm:text-5xl lg:text-6xl">
                  Become a GigTrix{' '}
                  <span className="text-gradient">Campus Ambassador</span>
                </h1>
              </Reveal>

              <Reveal delay={0.14}>
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink-300 sm:mt-5 sm:text-lg">
                  Represent GigTrix at your college, build a thriving student tech community, gain
                  real-world leadership experience, and help peers discover hackathons, workshops,
                  and career opportunities.
                </p>
              </Reveal>

              <Reveal delay={0.2}>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                  {isOpen ? (
                    <Button size="lg" onClick={handleApply} className="w-full sm:w-auto">
                      Apply Now
                      <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </Button>
                  ) : (
                    <Button size="lg" variant="glass" disabled className="w-full cursor-not-allowed opacity-70 sm:w-auto">
                      <Lock className="size-4" />
                      Applications Currently Paused
                    </Button>
                  )}
                  <Button
                    size="lg"
                    variant="glass"
                    href="#rewards"
                    onClick={(e) => {
                      e.preventDefault()
                      document.getElementById('rewards')?.scrollIntoView({ behavior: 'smooth' })
                    }}
                    className="w-full sm:w-auto"
                  >
                    Explore Perks &amp; Rewards
                  </Button>
                </div>
                <p className="mt-3 text-xs text-ink-400">
                  {isOpen
                    ? '100% free program · Reviewed within 2–4 days · Open to all colleges & years'
                    : 'Form submissions are currently paused. Check back when the next cohort opens.'}
                </p>
              </Reveal>
            </div>

            {/* Right column — Credential Pass Preview */}
            <Reveal delay={0.16} className="min-w-0 lg:col-span-5">
              <div className="relative mx-auto w-full max-w-md pt-3 pb-3">
                {/* Floating top-right chip */}
                <div className="absolute top-0 right-2 z-10 inline-flex items-center gap-1.5 rounded-full border border-plasma-400/30 bg-ink-900/95 px-2.5 py-1 font-mono text-[0.6rem] font-medium tracking-wider text-plasma-300 uppercase shadow-glow backdrop-blur sm:right-3 sm:px-3 sm:text-[0.65rem]">
                  <Sparkles className="size-3 shrink-0" /> Ambassador Spotlight
                </div>

                <SpotlightCard className="border-gradient glass w-full rounded-3xl p-4 shadow-glow-lg sm:p-7">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                      <LogoMark className="size-9 shrink-0 sm:size-10" />
                      <div className="min-w-0">
                        <p className="truncate font-mono text-[0.58rem] tracking-[0.14em] text-ink-400 uppercase sm:text-[0.62rem] sm:tracking-[0.18em]">
                          Official Credential
                        </p>
                        <p className="truncate font-display text-xs font-semibold text-white sm:text-sm">
                          Campus Ambassador Pass
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full border border-electric-400/30 bg-electric-500/10 px-2 py-0.5 font-mono text-[0.6rem] font-medium text-electric-300 sm:px-2.5 sm:py-1 sm:text-[0.65rem]">
                      2027–28
                    </span>
                  </div>

                  <div className="mt-5 flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-3.5 sm:mt-6 sm:gap-4 sm:p-4">
                    <div className="grid size-10 shrink-0 place-items-center rounded-2xl bg-brand text-white shadow-glow sm:size-12">
                      <ShieldCheck className="size-5 sm:size-6" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate font-display text-sm font-semibold text-white sm:text-base">
                          Verified Campus Lead
                        </p>
                        <BadgeCheck className="size-4 shrink-0 text-electric-400" />
                      </div>
                      <p className="truncate text-[0.7rem] text-ink-400 sm:text-xs">
                        Student Leadership Circle · Partner Campus
                      </p>
                      <span className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[0.6rem] font-medium text-emerald-300 ring-1 ring-emerald-500/20 sm:text-[0.65rem]">
                        <span className="size-1.5 shrink-0 rounded-full bg-emerald-400" />
                        Active Ambassador Status
                      </span>
                    </div>
                  </div>

                  {/* Milestone progress */}
                  <div className="mt-5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-ink-400">Monthly Milestone</span>
                      <span className="shrink-0 font-mono text-[0.7rem] font-medium text-emerald-300 sm:text-xs">
                        {ambassador.monthlyTarget.referrals} / {ambassador.monthlyTarget.referrals} Unlocked
                      </span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/[0.08]">
                      <div className="h-full w-full rounded-full bg-gradient-to-r from-electric-500 via-plasma-400 to-emerald-400" />
                    </div>
                  </div>

                  {/* Mini perks */}
                  <div className="mt-5 grid grid-cols-3 gap-2 sm:mt-6 sm:gap-2.5">
                    {[
                      { label: 'Certificate', icon: 'fileBadge', cls: 'text-electric-300 bg-electric-500/10 border-electric-400/20' },
                      { label: 'LOR Access', icon: 'fileText', cls: 'text-plasma-300 bg-plasma-500/10 border-plasma-400/20' },
                      { label: 'Swag Kit', icon: 'gift', cls: 'text-emerald-300 bg-emerald-500/10 border-emerald-400/20' },
                    ].map((perk) => (
                      <div
                        key={perk.label}
                        className={cn('flex min-w-0 flex-col items-center gap-1.5 rounded-2xl border px-1.5 py-2.5 text-center sm:px-2 sm:py-3', perk.cls)}
                      >
                        <AmbassadorIcon name={perk.icon} className="size-4 shrink-0" />
                        <span className="truncate text-[0.65rem] font-medium text-white sm:text-[0.7rem]">{perk.label}</span>
                      </div>
                    ))}
                  </div>
                </SpotlightCard>

                {/* Floating bottom-left pill */}
                <div className="absolute bottom-0 left-2 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-ink-900/95 px-2.5 py-1 font-mono text-[0.6rem] text-ink-300 shadow-lg backdrop-blur sm:left-3 sm:px-3 sm:text-[0.65rem]">
                  <BadgeCheck className="size-3.5 shrink-0 text-electric-400" /> Shareable Verified Profile
                </div>
              </div>
            </Reveal>
          </div>

          {/* 4-Column Stats Bar */}
          <Reveal delay={0.22}>
            <div className="mt-14 grid grid-cols-2 divide-y divide-white/[0.07] overflow-hidden rounded-3xl border border-white/[0.08] bg-white/[0.03] backdrop-blur sm:grid-cols-4 sm:divide-x sm:divide-y-0">
              {ambassador.stats.map((s) => (
                <div key={s.label} className="px-5 py-6 text-center sm:px-6 sm:py-7">
                  <p className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                    {s.value}
                  </p>
                  <p className="mt-1 font-mono text-[0.65rem] tracking-[0.16em] text-ink-400 uppercase">
                    {s.label}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>
        </Container>
      </section>

      {/* ======================== CORE PILLARS (3x2) ======================== */}
      <section id="why-ambassador" className="relative overflow-hidden bg-white py-16 text-ink-950 sm:py-24">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-grid-light mask-fade-b opacity-50" />
        <Container className="relative">
          <SectionHeading
            align="center"
            index="01"
            eyebrow="Core Program Pillars"
            title={
              <>
                Why Become a <span className="text-gradient-dark">Campus Ambassador?</span>
              </>
            }
            description="Develop leadership skills, expand your network across campuses, and build standout credentials while helping peers grow."
          />

          <motion.ul
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 'some' }}
            variants={stagger}
            className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {ambassador.pillars.map((p) => (
              <motion.li
                key={p.title}
                variants={rise}
                className="group rounded-3xl border border-ink-950/[0.07] bg-white p-6 shadow-card transition-[transform,box-shadow,border-color] duration-500 hover:-translate-y-1 hover:border-electric-500/25 hover:shadow-card-hover sm:p-7"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="grid size-12 place-items-center rounded-2xl bg-brand-soft text-electric-600 ring-1 ring-electric-500/15 transition-transform duration-500 group-hover:scale-105">
                    <AmbassadorIcon name={p.icon} className="size-5" />
                  </span>
                  <span className="rounded-full bg-mist-100 px-2.5 py-1 font-mono text-[0.65rem] font-medium tracking-wider text-ink-500 uppercase">
                    {p.tag}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-lg font-semibold tracking-tight text-ink-950">
                  {p.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-600">{p.text}</p>
              </motion.li>
            ))}
          </motion.ul>
        </Container>
      </section>

      {/* ======================== REWARDS & RECOGNITION ======================== */}
      <section id="rewards" className="relative overflow-hidden bg-ink-950 py-16 text-white sm:py-24">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-20 left-1/2 h-72 w-[50rem] -translate-x-1/2 rounded-full bg-electric-500/10 blur-[130px]"
        />
        <Container className="relative">
          <div className="rounded-4xl border border-white/[0.08] bg-white/[0.02] p-6 sm:p-10 lg:p-12">
            <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-2 rounded-full border border-plasma-400/30 bg-plasma-500/10 px-3 py-1 font-mono text-[0.68rem] tracking-[0.16em] text-plasma-300 uppercase">
                  <Trophy className="size-3.5" /> Rewards &amp; Recognition
                </span>
                <h2 className="mt-4 text-2xl leading-tight font-semibold tracking-[-0.03em] text-white sm:text-4xl">
                  Outstanding Leadership Deserves{' '}
                  <span className="text-gradient">Recognition &amp; Exclusive Perks</span>
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-ink-300 sm:text-base">
                  Active ambassadors unlock verified credentials, branded swag, event access, and
                  spotlights across GigTrix channels as they hit monthly milestones.
                </p>
              </div>

              <div className="w-full shrink-0 rounded-2xl border border-white/10 bg-ink-900/90 p-5 lg:w-72">
                <p className="font-mono text-[0.65rem] tracking-[0.18em] text-ink-400 uppercase">
                  Monthly Target Tier
                </p>
                <p className="mt-1 font-display text-lg font-semibold text-white">
                  {ambassador.monthlyTarget.label}
                </p>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full w-4/5 rounded-full bg-gradient-to-r from-electric-500 via-plasma-400 to-emerald-400" />
                </div>
                <p className="mt-2.5 text-xs text-ink-400">
                  Active status unlocks official certificate &amp; spotlight.
                </p>
              </div>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {ambassador.rewards.map((r) => (
                <SpotlightCard
                  key={r.title}
                  className="group rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5 transition-colors hover:border-electric-400/30"
                >
                  <span className="grid size-10 place-items-center rounded-xl bg-electric-500/10 text-electric-300 ring-1 ring-electric-400/20">
                    <AmbassadorIcon name={r.icon} className="size-5" />
                  </span>
                  <h3 className="mt-4 font-display text-base font-semibold text-white">
                    {r.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-400">{r.text}</p>
                </SpotlightCard>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* ================ RESPONSIBILITIES & MONTHLY STANDARD ================ */}
      <section id="responsibilities" className="relative overflow-hidden bg-mist-50 py-16 text-ink-950 sm:py-24">
        <Container className="relative">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            {/* Left: Responsibilities */}
            <div className="lg:col-span-7">
              <SectionHeading
                index="02"
                eyebrow="Role & Expectations"
                title="Ambassador Responsibilities"
                description="Simple, high-impact actions that help grow your campus tech circle every month."
              />
              <ul className="mt-8 divide-y divide-ink-950/[0.07] overflow-hidden rounded-3xl border border-ink-950/[0.07] bg-white shadow-card">
                {ambassador.responsibilities.map((item) => (
                  <li
                    key={item.title}
                    className="flex items-start gap-4 p-5 transition-colors hover:bg-mist-50 sm:p-6"
                  >
                    <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-xl bg-brand-soft text-electric-600 ring-1 ring-electric-500/15">
                      <CheckCircle2 className="size-4" />
                    </span>
                    <div>
                      <h3 className="font-display text-base font-semibold text-ink-950">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-ink-600">{item.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right: Monthly Requirement */}
            <Reveal delay={0.12} className="lg:col-span-5">
              <div className="overflow-hidden rounded-3xl border border-ink-950/[0.08] bg-white shadow-card">
                <div className="h-1.5 bg-gradient-to-r from-electric-500 via-plasma-500 to-volt-500" />
                <div className="p-6 sm:p-8">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-electric-500/10 px-3 py-1 font-mono text-[0.65rem] font-medium tracking-[0.16em] text-electric-700 uppercase">
                    Performance Standard
                  </span>
                  <h3 className="mt-4 font-display text-2xl font-semibold tracking-tight text-ink-950">
                    Monthly Performance Criteria
                  </h3>

                  <div className="mt-6 space-y-3.5">
                    {ambassador.criteria.map((c, i) => (
                      <div
                        key={c.title}
                        className="flex items-start gap-3.5 rounded-2xl border border-ink-950/[0.06] bg-mist-50 p-4"
                      >
                        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-brand font-mono text-xs font-semibold text-white">
                          {i + 1}
                        </span>
                        <div>
                          <p className="font-display text-sm font-semibold text-ink-950">
                            {c.title}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-ink-600">{c.text}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 rounded-2xl border border-ink-950/[0.06] bg-mist-100 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-sm font-medium text-ink-900">
                        <Calendar className="size-4 text-electric-600" /> Program Duration
                      </span>
                      <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-xs font-semibold text-electric-700 shadow-xs">
                        {ambassador.duration}
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-ink-600">
                      Time commitment is about {ambassador.weeklyHours}. Inactive spots may be
                      reassigned based on participation and performance.
                    </p>
                  </div>

                  <div className="mt-6">
                    {isOpen ? (
                      <Button variant="dark" size="lg" onClick={handleApply} className="w-full">
                        Apply as Ambassador <ArrowUpRight className="size-4" />
                      </Button>
                    ) : (
                      <Button variant="outline" size="lg" disabled className="w-full cursor-not-allowed opacity-70">
                        <Lock className="size-4" /> Applications Paused
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* ======================== 10-STEP AMBASSADOR JOURNEY ======================== */}
      <section id="selection-process" className="relative overflow-hidden bg-ink-950 py-16 text-white sm:py-24">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-grid mask-radial opacity-35" />
        <Container className="relative">
          <SectionHeading
            align="center"
            tone="dark"
            index="03"
            eyebrow="Ambassador Journey"
            title="How It Works"
            description="A transparent 10-step journey from application to verified rewards and certificates."
          />

          <div className="mt-12 grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {ambassador.steps.map((s) => (
              <div
                key={s.step}
                className="flex flex-col items-center rounded-3xl border border-white/[0.08] bg-white/[0.03] p-5 text-center transition-colors hover:border-electric-400/35"
              >
                <span className="grid size-10 place-items-center rounded-full bg-brand font-mono text-xs font-semibold text-white shadow-glow">
                  {s.step}
                </span>
                <p className="mt-4 font-mono text-[0.62rem] tracking-[0.18em] text-ink-400 uppercase">
                  Step {s.step}
                </p>
                <h3 className="mt-1.5 font-display text-sm font-semibold text-white">
                  {s.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-400">{s.text}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* ======================== ELIGIBILITY CRITERIA ======================== */}
      <section id="eligibility" className="bg-white py-16 text-ink-950 sm:py-24">
        <Container>
          <div className="mx-auto max-w-5xl rounded-4xl border border-ink-950/[0.08] bg-mist-50 p-6 shadow-card sm:p-10">
            <SectionHeading
              align="center"
              index="04"
              eyebrow="Who Can Apply?"
              title="Eligibility Criteria"
              description="Open to passionate students from every branch, year, and college."
            />

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {ambassador.eligibility.map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-ink-950/[0.06] bg-white p-5"
                >
                  <span className="grid size-9 place-items-center rounded-xl bg-brand-soft text-electric-600">
                    <AmbassadorIcon name={item.icon} className="size-4" />
                  </span>
                  <h3 className="mt-3.5 font-display text-base font-semibold text-ink-950">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink-600">{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* ======================== FAQ ACCORDION ======================== */}
      <section id="faq" className="border-t border-ink-950/[0.06] bg-mist-50 py-16 text-ink-950 sm:py-24">
        <Container>
          <div className="mx-auto max-w-3xl">
            <SectionHeading
              align="center"
              index="05"
              eyebrow="Got Questions?"
              title="Frequently Asked Questions"
            />

            <div className="mt-10 space-y-3">
              {ambassador.faqs.map((item, i) => {
                const expanded = openFaq === i
                return (
                  <div
                    key={item.q}
                    className="overflow-hidden rounded-2xl border border-ink-950/[0.08] bg-white shadow-xs transition-colors hover:border-electric-500/25"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(expanded ? -1 : i)}
                      aria-expanded={expanded}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
                    >
                      <span className="flex items-center gap-3 font-display text-sm font-semibold text-ink-950 sm:text-base">
                        <HelpCircle className="size-4 shrink-0 text-electric-600" />
                        {item.q}
                      </span>
                      <ChevronDown
                        className={cn(
                          'size-5 shrink-0 text-ink-500 transition-transform duration-300',
                          expanded && 'rotate-180 text-electric-600',
                        )}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {expanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25 }}
                          className="overflow-hidden"
                        >
                          <p className="border-t border-ink-950/[0.06] px-5 py-4 text-sm leading-relaxed text-ink-600 sm:px-6">
                            {item.a}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )
              })}
            </div>
          </div>
        </Container>
      </section>

      {/* ======================== APPLICATION FORM (SUPABASE) ======================== */}
      {isOpen && !ambassador.applyUrl && <AmbassadorForm />}

      {/* ======================== BOTTOM CTA ======================== */}
      <section className="relative overflow-hidden bg-ink-950 py-16 text-white sm:py-24">
        <div
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-1/2 h-80 w-[48rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-electric-500/15 blur-[130px]"
        />
        <Container className="relative text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-3.5 py-1 font-mono text-[0.68rem] tracking-[0.16em] text-electric-300 uppercase">
            Start Your Leadership Journey
          </span>
          <h2 className="mx-auto mt-5 max-w-2xl text-3xl leading-tight font-semibold tracking-[-0.03em] text-white sm:text-5xl">
            Ready to Represent <span className="text-gradient">Your Campus?</span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-ink-300 sm:text-base">
            Lead GigTrix at your college, connect students with real opportunities, and build
            experience that sets you apart.
          </p>
          <div className="mt-8 flex justify-center">
            {isOpen ? (
              <Button size="lg" onClick={handleApply}>
                Apply as Campus Ambassador
                <ArrowUpRight className="size-4" />
              </Button>
            ) : (
              <Button size="lg" variant="glass" disabled className="cursor-not-allowed opacity-70">
                <Lock className="size-4" /> Applications Currently Paused
              </Button>
            )}
          </div>
        </Container>
      </section>
    </main>
  )
}
