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
        className={`inline-block ${gradient ? 'text-gradient' : ''}`}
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
    <section id="home" aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-ink-950 pt-22 pb-14 sm:pt-32 sm:pb-20 lg:pt-36">
      {/* Background layers */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-grid mask-radial opacity-50" />
        <NetworkCanvas className="absolute inset-0 size-full opacity-50 sm:opacity-70" />
        <div className="absolute -top-40 left-[10%] size-[36rem] animate-aurora rounded-full bg-electric-600/[0.12] blur-[140px]" />
        <div className="absolute top-20 right-[-10%] size-[32rem] animate-aurora rounded-full bg-plasma-600/[0.08] blur-[140px] [animation-delay:-6s]" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink-950 to-transparent" />
      </div>

      <Container>
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-8">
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
                className="group inline-flex max-w-full items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] py-1.5 pr-3 pl-1.5 text-xs text-ink-300 backdrop-blur transition hover:border-white/20 hover:text-white sm:gap-3 sm:pr-4 sm:text-sm"
              >
                <span className="shrink-0 rounded-full bg-brand px-2 py-0.5 font-mono text-[0.64rem] font-semibold tracking-wider text-white uppercase sm:px-2.5 sm:text-[0.68rem]">
                  GigTrix
                </span>
                <span className="truncate">{site.tagline}</span>
                <ArrowRight className="size-3.5 shrink-0 transition-transform group-hover:translate-x-0.5" />
              </button>
            </motion.div>

            <h1
              id="hero-title"
              className="mt-5 text-[2.2rem] leading-[1.08] font-semibold tracking-[-0.035em] text-white sm:mt-7 sm:text-6xl sm:leading-[1.02] md:text-7xl xl:text-[5.25rem]"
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
              className="mt-5 max-w-xl text-[0.95rem] leading-relaxed text-ink-300 sm:mt-7 sm:text-lg"
            >
              Join a community of learners, builders, and creators. Discover opportunities, develop your skills,
              collaborate with talented people, and turn your ideas into reality.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease, delay: 0.7 }}
              className="mt-7 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:items-center"
            >
              <Button size="lg" onClick={joinCommunity} className="w-full sm:w-auto">
                Join Our Community
                <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Button>
              <Button size="lg" variant="glass" href="#events" onClick={(e) => { e.preventDefault(); scrollToHash('#events') }} className="w-full sm:w-auto">
                Explore Opportunities
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 1 }}
              className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-ink-400 sm:mt-10 sm:gap-x-6 sm:gap-y-3 sm:text-sm"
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
          <Stats className="mt-10 sm:mt-16 lg:mt-12" />
        </motion.div>
      </Container>
    </section>
  )
}
