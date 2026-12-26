import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { offerings } from '../data/content'
import { scrollToHash } from '../lib/actions'
import { Container } from '../components/ui/Container'
import { Icon } from '../components/ui/Icon'
import { rise, stagger } from '../components/ui/Reveal'
import { SectionHeading } from '../components/ui/SectionHeading'
import { SpotlightCard } from '../components/ui/SpotlightCard'

export function Offerings() {
  return (
    <section id="opportunities" aria-labelledby="offer-title" className="relative overflow-hidden bg-ink-950 py-24 sm:py-32">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-grid mask-radial opacity-50" />
      <div aria-hidden className="pointer-events-none absolute top-1/3 left-1/2 h-[30rem] w-[60rem] -translate-x-1/2 rounded-full bg-electric-700/20 blur-[140px]" />

      <Container className="relative">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            index="02"
            eyebrow="What we offer"
            tone="dark"
            title={
              <span id="offer-title">
                Everything you need to <span className="text-gradient">learn, build &amp; grow.</span>
              </span>
            }
            description="From your first workshop to your first internship — GigTrix gives you the experiences, people and opportunities that accelerate your journey."
          />
        </div>

        <motion.ul
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-80px' }}
          className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {offerings.map((o, i) => (
            <motion.li key={o.title} variants={rise} className="h-full">
              <SpotlightCard className="group glass relative flex h-full flex-col overflow-hidden rounded-3xl p-6 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 hover:border-white/20 hover:bg-white/[0.06] sm:p-7">
                {/* top accent line */}
                <span
                  aria-hidden
                  className={`absolute inset-x-6 top-0 h-px scale-x-0 bg-gradient-to-r ${o.accent} transition-transform duration-700 group-hover:scale-x-100`}
                />
                <div className="flex items-start justify-between">
                  <div className="relative">
                    <span
                      aria-hidden
                      className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${o.accent} opacity-40 blur-xl transition-opacity duration-500 group-hover:opacity-80`}
                    />
                    <span className={`relative grid size-12 place-items-center rounded-2xl bg-gradient-to-br ${o.accent} p-px`}>
                      <span className="grid size-full place-items-center rounded-[15px] bg-ink-900/90">
                        <Icon
                          name={o.icon}
                          className="size-[1.35rem] text-white transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6"
                          strokeWidth={1.75}
                        />
                      </span>
                    </span>
                  </div>
                  <span className="font-mono text-xs text-ink-500 transition-colors group-hover:text-ink-300">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                </div>
                <h3 className="mt-7 text-lg leading-snug font-semibold tracking-tight text-white">{o.title}</h3>
                <p className="mt-2.5 text-[0.92rem] leading-relaxed text-ink-400">{o.text}</p>
                <a
                  href="#events"
                  onClick={(e) => {
                    e.preventDefault()
                    scrollToHash('#events')
                  }}
                  className="mt-auto inline-flex translate-y-1 items-center gap-1.5 pt-6 text-sm font-medium text-electric-300 opacity-70 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100"
                >
                  Explore <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  <span className="sr-only">{o.title}</span>
                </a>
              </SpotlightCard>
            </motion.li>
          ))}
        </motion.ul>
      </Container>
    </section>
  )
}
