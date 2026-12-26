import { ArrowUp, ArrowUpRight, Mail } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { navLinks, site } from '../../data/site'
import { joinCommunity, openContact, scrollToHash } from '../../lib/actions'
import { Container } from '../ui/Container'
import { Logo } from '../ui/Logo'
import { SocialIcon } from '../ui/SocialIcon'

export function Footer() {
  const { pathname } = useLocation()
  const isHome = pathname === '/'
  const year = new Date().getFullYear()

  const nav = (e, href) => {
    if (!isHome) return
    e.preventDefault()
    scrollToHash(href)
  }

  return (
    <footer className="relative overflow-hidden bg-ink-950 text-ink-300">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-electric-500/50 to-transparent" />
      <div aria-hidden className="pointer-events-none absolute -bottom-40 left-1/2 h-80 w-[60rem] -translate-x-1/2 rounded-full bg-electric-600/[0.08] blur-[120px]" />

      <Container className="relative pt-14 pb-8 sm:pt-20 sm:pb-10">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Logo />
            <p className="mt-5 font-display text-xl font-medium tracking-tight text-white">{site.tagline}</p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink-400">
              A technology, innovation and student community for learners, builders and creators.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {site.socials.map((s) => (
                <a
                  key={s.name}
                  href={s.href}
                  aria-label={`GigTrix on ${s.name}`}
                  target={s.href.startsWith('http') ? '_blank' : undefined}
                  rel="noopener noreferrer"
                  className="grid size-10 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-ink-300 transition hover:-translate-y-0.5 hover:border-electric-400/40 hover:text-white"
                >
                  <SocialIcon name={s.icon} />
                </a>
              ))}
            </div>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-8">
            <div>
              <h3 className="font-mono text-[0.7rem] font-medium tracking-[0.18em] text-ink-400 uppercase">Explore</h3>
              <ul className="mt-5 space-y-3 text-sm">
                {navLinks.map((l) => (
                  <li key={l.href}>
                    <a href={isHome ? l.href : `/${l.href}`} onClick={(e) => nav(e, l.href)} className="transition hover:text-white">
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-mono text-[0.7rem] font-medium tracking-[0.18em] text-ink-400 uppercase">Get involved</h3>
              <ul className="mt-5 space-y-3 text-sm">
                <li><button type="button" onClick={joinCommunity} className="transition hover:text-white">Join the community</button></li>
                <li><a href={isHome ? '#events' : '/#events'} onClick={(e) => nav(e, '#events')} className="transition hover:text-white">Upcoming events</a></li>
                <li><button type="button" onClick={() => openContact('partnership')} className="transition hover:text-white">Partner with us</button></li>
                <li><button type="button" onClick={() => openContact('event', 'Event collaboration')} className="transition hover:text-white">Host an event</button></li>
                <li><button type="button" onClick={() => openContact('speaking', 'Speaking / mentoring')} className="transition hover:text-white">Speak or mentor</button></li>
              </ul>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <h3 className="font-mono text-[0.7rem] font-medium tracking-[0.18em] text-ink-400 uppercase">Contact</h3>
              <ul className="mt-5 space-y-3 text-sm">
                <li>
                  <a href={`mailto:${site.email}`} className="inline-flex items-center gap-2 transition hover:text-white">
                    <Mail className="size-4 text-electric-400" /> {site.email}
                  </a>
                </li>
                {site.partnershipsEmail && site.partnershipsEmail !== site.email && (
                  <li>
                    <a href={`mailto:${site.partnershipsEmail}`} className="inline-flex items-center gap-2 transition hover:text-white">
                      <ArrowUpRight className="size-4 text-plasma-400" /> {site.partnershipsEmail}
                    </a>
                  </li>
                )}
              </ul>
            </div>
          </nav>
        </div>

        {/* Oversized wordmark */}
        <div aria-hidden className="pointer-events-none mt-8 select-none overflow-hidden sm:mt-14">
          <p className="bg-gradient-to-b from-white/[0.09] to-transparent bg-clip-text pb-2 text-center font-display text-[21vw] leading-[1.02] font-semibold tracking-[-0.055em] text-transparent sm:text-[18vw] lg:text-[15rem]">
            GigTrix
          </p>
        </div>

        <div className="mt-2 flex flex-col-reverse items-start justify-between gap-6 border-t border-white/[0.07] pt-8 text-sm sm:flex-row sm:items-center">
          <p className="text-ink-400">© {year} GigTrix. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link to="/privacy" className="transition hover:text-white">Privacy Policy</Link>
            <Link to="/terms" className="transition hover:text-white">Terms &amp; Conditions</Link>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 text-xs transition hover:border-white/25 hover:text-white"
            >
              Back to top <ArrowUp className="size-3.5" />
            </button>
          </div>
        </div>
      </Container>
    </footer>
  )
}
