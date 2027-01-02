import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Bell, CalendarDays, Clock, LoaderCircle, MapPin, Radio } from 'lucide-react'
import { eventCategories } from '../data/content'
import { joinCommunity, openContact } from '../lib/actions'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import { cn } from '../lib/cn'
import { Button } from '../components/ui/Button'
import { Container } from '../components/ui/Container'
import { Reveal } from '../components/ui/Reveal'
import { SectionHeading } from '../components/ui/SectionHeading'

const categoryStyle = {
  hackathon: { label: 'Hackathon', cls: 'bg-electric-500/10 text-electric-700 ring-electric-500/20' },
  workshop: { label: 'Workshop', cls: 'bg-plasma-500/10 text-plasma-700 ring-plasma-500/20' },
  webinar: { label: 'Webinar', cls: 'bg-sky-500/10 text-sky-700 ring-sky-500/20' },
  competition: { label: 'Competition', cls: 'bg-amber-500/10 text-amber-700 ring-amber-500/25' },
  internship: { label: 'Internship', cls: 'bg-emerald-500/10 text-emerald-700 ring-emerald-500/20' },
  program: { label: 'Student Program', cls: 'bg-fuchsia-500/10 text-fuchsia-700 ring-fuchsia-500/20' },
}

function formatDate(iso) {
  const d = new Date(`${iso}T00:00:00`)
  return {
    day: d.toLocaleDateString('en-US', { day: '2-digit' }),
    month: d.toLocaleDateString('en-US', { month: 'short' }),
    full: d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }),
  }
}

function EventCard({ ev }) {
  const date = formatDate(ev.date)
  const cat = categoryStyle[ev.category]
  const onCta = () => {
    if (ev.link) window.open(ev.link, '_blank', 'noopener,noreferrer')
    else openContact(ev.category === 'internship' ? 'general' : 'event', `${ev.cta}: ${ev.title}`)
  }

  return (
    <motion.article
      layout
      initial={{ opacity: 0, scale: 0.96, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="group relative flex flex-col overflow-hidden rounded-3xl border border-ink-950/[0.07] bg-white p-6 shadow-card transition-[box-shadow,transform,border-color] duration-500 hover:-translate-y-1 hover:border-electric-500/25 hover:shadow-card-hover sm:p-7"
    >
      <span aria-hidden className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-brand transition-transform duration-700 group-hover:scale-x-100" />

      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className={cn('rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset', cat.cls)}>{cat.label}</span>
          {ev.isDemo && (
            <span className="inline-flex items-center gap-1 rounded-full bg-ink-950/[0.04] px-2.5 py-1 font-mono text-[0.65rem] font-medium tracking-wider text-ink-500 uppercase ring-1 ring-ink-950/[0.06] ring-inset">
              <FlaskConical className="size-3" /> Demo
            </span>
          )}
        </div>
        <time dateTime={ev.date} className="shrink-0 text-center" title={date.full}>
          <span className="block font-display text-3xl leading-none font-semibold tracking-tight text-ink-950">{date.day}</span>
          <span className="mt-1 block font-mono text-[0.68rem] font-medium tracking-[0.18em] text-electric-600 uppercase">
            {date.month}
          </span>
        </time>
      </div>

      <h3 className="mt-5 text-xl leading-snug font-semibold tracking-tight text-ink-950">{ev.title}</h3>
      <p className="mt-2.5 text-[0.93rem] leading-relaxed text-ink-500">{ev.description}</p>

      <ul className="mt-5 grid gap-2 text-sm text-ink-600">
        <li className="flex items-center gap-2.5">
          <CalendarDays className="size-4 text-ink-400" /> {date.full}
        </li>
        <li className="flex items-center gap-2.5">
          <Clock className="size-4 text-ink-400" /> {ev.duration}
        </li>
        <li className="flex items-center gap-2.5">
          {ev.mode === 'Online' || ev.mode === 'Remote' ? (
            <Radio className="size-4 text-ink-400" />
          ) : (
            <MapPin className="size-4 text-ink-400" />
          )}
          {ev.mode} · {ev.location}
        </li>
      </ul>

      <div className="mt-5 flex flex-wrap gap-1.5">
        {ev.tags.map((t) => (
          <span key={t} className="rounded-md bg-mist-100 px-2 py-1 font-mono text-[0.68rem] text-ink-600">
            {t}
          </span>
        ))}
      </div>

      <div className="mt-auto pt-6">
        <button
          type="button"
          onClick={onCta}
          className="inline-flex w-full items-center justify-between rounded-2xl bg-ink-950 px-5 py-3 text-sm font-medium text-white transition-all duration-300 group-hover:bg-brand"
        >
          {ev.cta}
          <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </button>
      </div>
    </motion.article>
  )
}

export function Events({ index = '03', headingAs = 'h2' }) {
  const [active, setActive] = useState('all')
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(isSupabaseConfigured)

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false)
      return
    }
    let cancelled = false
    supabase
      .from('events')
      .select('id, category, title, event_date, duration, mode, location, description, tags, cta, link')
      .eq('is_published', true)
      .order('event_date', { ascending: true })
      .then(({ data, error }) => {
        if (cancelled) return
        if (!error && Array.isArray(data)) {
          setEvents(
            data.map((row) => ({
              id: row.id,
              category: row.category,
              title: row.title,
              date: row.event_date,
              duration: row.duration,
              mode: row.mode,
              location: row.location,
              description: row.description,
              tags: row.tags || [],
              cta: row.cta || 'Register',
              link: row.link,
            })),
          )
        }
        setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const counts = useMemo(() => {
    const c = { all: events.length }
    events.forEach((e) => (c[e.category] = (c[e.category] ?? 0) + 1))
    return c
  }, [events])

  const list = useMemo(
    () =>
      events
        .filter((e) => active === 'all' || e.category === active)
        .sort((a, b) => a.date.localeCompare(b.date)),
    [active, events],
  )

  return (
    <section id="events" aria-labelledby="events-title" className="relative overflow-hidden bg-mist-50 py-16 text-ink-950 sm:py-24 lg:py-28">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-dots-light opacity-40 mask-fade-b" />
      <div aria-hidden className="pointer-events-none absolute -top-40 -left-40 size-[34rem] rounded-full bg-electric-400/[0.08] blur-[120px]" />

      <Container className="relative">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            index={index}
            as={headingAs}
            eyebrow="Events & Opportunities"
            title={
              <span id="events-title">
                Discover what&apos;s <span className="text-gradient-dark">happening next.</span>
              </span>
            }
            description="Hackathons, workshops, webinars, competitions, internships and student programs — all in one place."
          />
        </div>

        {/* Filters & Grid or Loading / Empty Showcase */}
        {loading ? (
          <div className="mt-12 flex items-center justify-center rounded-3xl border border-ink-950/[0.07] bg-white py-20 text-ink-500 shadow-card">
            <LoaderCircle className="mr-3 size-5 animate-spin text-electric-500" />
            <span className="text-sm font-medium">Loading upcoming events...</span>
          </div>
        ) : events.length > 0 ? (
          <>
            <Reveal delay={0.1}>
              <div
                role="tablist"
                aria-label="Filter events by category"
                className="no-scrollbar -mx-5 mt-12 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
              >
                {eventCategories.map((c) => {
                  const selected = active === c.id
                  const count = counts[c.id] ?? 0
                  return (
                    <button
                      key={c.id}
                      role="tab"
                      type="button"
                      aria-selected={selected}
                      aria-controls="events-grid"
                      onClick={() => setActive(c.id)}
                      className={cn(
                        'relative inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium transition-colors',
                        selected ? 'text-white' : 'bg-white text-ink-600 ring-1 ring-ink-950/[0.08] hover:text-ink-950 hover:ring-ink-950/20',
                      )}
                    >
                      {selected && (
                        <motion.span
                          layoutId="event-filter"
                          className="absolute inset-0 rounded-full bg-ink-950 shadow-[0_8px_24px_-8px_rgba(5,8,22,0.5)]"
                          transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                        />
                      )}
                      <span className="relative">{c.label}</span>
                      <span
                        className={cn(
                          'relative rounded-full px-1.5 font-mono text-[0.68rem]',
                          selected ? 'bg-white/15 text-white' : 'bg-mist-100 text-ink-500',
                        )}
                      >
                        {count}
                      </span>
                    </button>
                  )
                })}
              </div>
            </Reveal>

            <motion.div id="events-grid" role="tabpanel" layout className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {list.map((ev) => (
                  <EventCard key={ev.id} ev={ev} />
                ))}
              </AnimatePresence>
              {list.length === 0 && (
                <div className="col-span-full rounded-3xl border border-dashed border-ink-950/15 bg-white p-12 text-center">
                  <p className="font-display text-xl font-semibold">Nothing here yet</p>
                  <p className="mt-2 text-ink-500">New listings in this category are coming soon — check back shortly.</p>
                </div>
              )}
            </motion.div>
          </>
        ) : (
          <Reveal delay={0.1} className="mt-10 sm:mt-12">
            <div className="relative overflow-hidden rounded-3xl bg-ink-950 px-5 py-10 text-center text-white shadow-card sm:rounded-[2rem] sm:px-12 sm:py-16">
              <div aria-hidden className="pointer-events-none absolute inset-0 bg-grid opacity-40 mask-radial" />
              <div aria-hidden className="pointer-events-none absolute -top-24 left-1/2 size-80 -translate-x-1/2 rounded-full bg-white/[0.04] blur-[100px]" />

              <div className="relative mx-auto max-w-2xl">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-3.5 py-1.5 font-mono text-[0.7rem] font-medium tracking-[0.18em] text-electric-300 uppercase">
                  <span className="size-2 shrink-0 rounded-full bg-brand" />
                  Coming Soon
                </span>

                <h3 className="mt-5 font-display text-2xl font-semibold tracking-tight sm:mt-6 sm:text-4xl">
                  Upcoming events are being <span className="text-gradient">lined up.</span>
                </h3>
                <p className="mt-3.5 text-sm leading-relaxed text-ink-300 sm:mt-4 sm:text-lg">
                  We&apos;re announcing our first wave of hackathons, workshops, webinars, competitions, internships and
                  student programs soon. Join our community to get first access when registrations open.
                </p>

                <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:mt-8 sm:flex-row">
                  <Button size="lg" onClick={joinCommunity} className="w-full sm:w-auto">
                    <Bell className="size-4" /> Get Notified on WhatsApp
                  </Button>
                  <Button size="lg" variant="glass" onClick={() => openContact('event', 'Propose an event or workshop')} className="w-full sm:w-auto">
                    Propose an Event <ArrowUpRight className="size-4" />
                  </Button>
                </div>
              </div>
            </div>
          </Reveal>
        )}
      </Container>
    </section>
  )
}
