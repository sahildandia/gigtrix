import { motion } from 'framer-motion'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { site } from '../../data/site'
import { joinCommunity, scrollToHash } from '../../lib/actions'
import { Button } from '../ui/Button'
import { Container } from '../ui/Container'
import { HeroVisual } from './HeroVisual'
import { NetworkCanvas } from './NetworkCanvas'
import { Stats } from './Stats'

const ease = [0.16, 1, 0.3, 1]
const line1 = ['Where', 'Ideas']
const line2 = ['Meet', 'Innovation.']

function Word({ children, i, gradient }) {
  return (
    <span className="inline-block overflow-hidden pb-[0.12em] align-bottom">
      <motion.span
        className={`inline-block ${gradient ? 'text-gradient animate-shimmer' : ''}`}
        initial={{ y: '110%' }}
        animate={{ y: 0 }}
        transition={{ duration: 1, ease, delay: 0.15 + i * 0.08 }}
      >
        {children}
      </motion.span>
    </span>
  )
}

export function Hero() {
  return (
    <section id="home" aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-ink-950 pt-28 sm:pt-32 lg:pt-36">
      {/* Background layers */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-grid mask-radial opacity-70" />
        <NetworkCanvas className="absolute inset-0 size-full opacity-80" />
        <div className="absolute -top-40 left-[10%] size-[36rem] animate-aurora rounded-full bg-electric-600/25 blur-[140px]" />
        <div className="absolute top-20 right-[-10%] size-[32rem] animate-aurora rounded-full bg-plasma-600/25 blur-[140px] [animation-delay:-6s]" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink-950 to-transparent" />
      </div>

      <Container>
        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-8">
          {/* Copy */}
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease }}
            >
              <button
                type="button"
                onClick={() => scrollToHash('#about')}
                className="group inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/[0.04] py-1.5 pr-4 pl-1.5 text-sm text-ink-300 backdrop-blur transition hover:border-white/20 hover:text-white"
              >
                <span className="rounded-full bg-brand px-2.5 py-0.5 font-mono text-[0.68rem] font-semibold tracking-wider text-white uppercase">
                  GigTrix
                </span>
                {site.tagline}
                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </button>
            </motion.div>

            <h1
              id="hero-title"
              className="mt-7 text-[2.9rem] leading-[1.02] font-semibold tracking-[-0.045em] text-white sm:text-6xl md:text-7xl xl:text-[5.4rem]"
            >
              <span className="block">
                {line1.map((w, i) => (
                  <span key={w}>
                    <Word i={i}>{w}</Word>{' '}
                  </span>
                ))}
              </span>
              <span className="block">
                {line2.map((w, i) => (
                  <span key={w}>
                    <Word i={i + 2} gradient={w === 'Innovation.'}>
                      {w}
                    </Word>{' '}
                  </span>
                ))}
              </span>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease, delay: 0.55 }}
              className="mt-7 max-w-xl text-base leading-relaxed text-ink-300 sm:text-lg"
            >
              Join a community of learners, builders, and creators. Discover opportunities, develop your skills,
              collaborate with talented people, and turn your ideas into reality.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease, delay: 0.7 }}
              className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center"
            >
              <Button size="lg" onClick={joinCommunity}>
                Join Our Community
                <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Button>
              <Button size="lg" variant="glass" href="#events" onClick={(e) => { e.preventDefault(); scrollToHash('#events') }}>
                Explore Opportunities
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 1 }}
              className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-ink-400"
            >
              {['Students', 'Developers', 'Designers', 'Innovators', 'Creators'].map((t) => (
                <span key={t} className="inline-flex items-center gap-2">
                  <span className="size-1 rounded-full bg-electric-400" />
                  {t}
                </span>
              ))}
            </motion.div>
          </div>

          {/* Visual */}
          <div className="relative lg:col-span-5">
            <HeroVisual />
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease, delay: 0.9 }}
        >
          <Stats className="mt-16 lg:mt-12" />
        </motion.div>
      </Container>
    </section>
  )
}
