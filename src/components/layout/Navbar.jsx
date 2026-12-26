import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { navLinks, site } from '../../data/site'
import { joinCommunity, scrollToHash } from '../../lib/actions'
import { cn } from '../../lib/cn'
import { useScrolled, useScrollSpy } from '../../hooks/useScrollSpy'
import { Button } from '../ui/Button'
import { Logo } from '../ui/Logo'
import { SocialIcon } from '../ui/SocialIcon'

const ids = navLinks.map((l) => l.href.slice(1))
const ease = [0.16, 1, 0.3, 1]

export function Navbar() {
  const { pathname } = useLocation()
  const isHome = pathname === '/'
  const scrolled = useScrolled()
  const active = useScrollSpy(ids, isHome)
  const [open, setOpen] = useState(false)

  // Lock body scroll while the mobile menu is open; close on Escape.
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const handleNav = (e, href) => {
    if (!isHome) return // let the browser navigate to /#section
    e.preventDefault()
    setOpen(false)
    // wait for the menu exit animation to release scroll-lock
    setTimeout(() => scrollToHash(href), open ? 260 : 0)
  }

  const onJoin = () => {
    setOpen(false)
    setTimeout(joinCommunity, open ? 260 : 0)
  }

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div
        className={cn(
          'transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
          scrolled || !isHome || open
            ? 'border-b border-white/[0.07] bg-ink-950/75 backdrop-blur-xl backdrop-saturate-150'
            : 'border-b border-transparent bg-transparent',
        )}
      >
        <nav
          aria-label="Primary"
          className={cn(
            'mx-auto flex max-w-7xl items-center justify-between px-5 transition-[height] duration-500 sm:px-8 lg:px-10',
            scrolled ? 'h-16' : 'h-[4.5rem] lg:h-20',
          )}
        >
          <Link
            to="/"
            onClick={(e) => isHome && handleNav(e, '#home')}
            aria-label={`${site.name} — home`}
            className="relative z-10 shrink-0"
          >
            <Logo markClassName="size-8 sm:size-9" />
          </Link>

          {/* Desktop links */}
          <ul className="hidden items-center gap-0.5 rounded-full border border-white/[0.08] bg-white/[0.03] p-1 lg:flex">
            {navLinks.map((link) => {
              const id = link.href.slice(1)
              const isActive = isHome && active === id
              return (
                <li key={link.href}>
                  <a
                    href={isHome ? link.href : `/${link.href}`}
                    onClick={(e) => handleNav(e, link.href)}
                    aria-current={isActive ? 'true' : undefined}
                    className={cn(
                      'relative block rounded-full px-3.5 py-1.5 text-[0.875rem] font-medium transition-colors xl:px-4',
                      isActive ? 'text-white' : 'text-ink-300 hover:text-white',
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="nav-pill"
                        className="absolute inset-0 rounded-full bg-white/[0.09] ring-1 ring-white/10"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      />
                    )}
                    <span className="relative">{link.label}</span>
                  </a>
                </li>
              )
            })}
          </ul>

          <div className="flex items-center gap-2">
            <Button size="sm" onClick={onJoin} className="hidden h-10 px-5 sm:inline-flex">
              Join Community
              <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Button>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'Close menu' : 'Open menu'}
              className="relative z-10 grid size-10 place-items-center rounded-full border border-white/10 bg-white/5 text-white transition hover:bg-white/10 lg:hidden"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={open ? 'x' : 'menu'}
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {open ? <X className="size-5" /> : <Menu className="size-5" />}
                </motion.span>
              </AnimatePresence>
            </button>
          </div>
        </nav>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            key="mobile-menu"
            initial={{ clipPath: 'circle(0% at calc(100% - 2.6rem) 2.2rem)' }}
            animate={{ clipPath: 'circle(150% at calc(100% - 2.6rem) 2.2rem)' }}
            exit={{ clipPath: 'circle(0% at calc(100% - 2.6rem) 2.2rem)' }}
            transition={{ duration: 0.55, ease }}
            className="fixed inset-0 -z-10 min-h-[100dvh] overflow-y-auto bg-ink-950 lg:hidden"
          >
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-grid mask-radial opacity-60" />
            <div aria-hidden className="pointer-events-none absolute -top-24 right-0 size-80 rounded-full bg-plasma-600/30 blur-[100px]" />
            <div aria-hidden className="pointer-events-none absolute bottom-0 -left-20 size-80 rounded-full bg-electric-600/30 blur-[100px]" />

            <div className="relative flex min-h-full flex-col px-6 pt-24 pb-10">
              <motion.ul
                initial="hidden"
                animate="show"
                variants={{ show: { transition: { staggerChildren: 0.05, delayChildren: 0.15 } } }}
                className="flex flex-col"
              >
                {navLinks.map((link, i) => (
                  <motion.li
                    key={link.href}
                    variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease } } }}
                  >
                    <a
                      href={isHome ? link.href : `/${link.href}`}
                      onClick={(e) => handleNav(e, link.href)}
                      className="group flex items-baseline gap-4 border-b border-white/[0.07] py-4"
                    >
                      <span className="font-mono text-xs text-ink-400">0{i + 1}</span>
                      <span
                        className={cn(
                          'font-display text-3xl font-medium tracking-tight transition-colors',
                          isHome && active === link.href.slice(1) ? 'text-gradient' : 'text-white group-hover:text-electric-300',
                        )}
                      >
                        {link.label}
                      </span>
                    </a>
                  </motion.li>
                ))}
              </motion.ul>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0, transition: { delay: 0.5, duration: 0.5, ease } }}
                className="mt-auto pt-10"
              >
                <Button size="lg" onClick={onJoin} className="w-full">
                  Join Community <ArrowUpRight className="size-4" />
                </Button>
                <div className="mt-6 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="font-mono text-xs tracking-widest text-ink-400 uppercase">{site.tagline}</p>
                  <div className="flex gap-2">
                    {site.socials.map((s) => (
                      <a
                        key={s.name}
                        href={s.href}
                        aria-label={s.name}
                        className="grid size-9 place-items-center rounded-full border border-white/10 text-ink-300 hover:text-white"
                      >
                        <SocialIcon name={s.icon} />
                      </a>
                    ))}
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
