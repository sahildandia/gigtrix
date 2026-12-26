import { motion } from 'framer-motion'
import { ArrowUpRight, Check } from 'lucide-react'
import { community } from '../data/content'
import { joinCommunity } from '../lib/actions'
import { Button } from '../components/ui/Button'
import { Container } from '../components/ui/Container'
import { Icon } from '../components/ui/Icon'
import { LogoMark } from '../components/ui/Logo'
import { Reveal, rise, stagger } from '../components/ui/Reveal'
import { SectionHeading } from '../components/ui/SectionHeading'
import { SpotlightCard } from '../components/ui/SpotlightCard'

/* Abstract community graph — nodes are roles, never real people. */
const nodes = [
  { x: 50, y: 50, r: 9, label: 'You', core: true },
  { x: 18, y: 24, r: 6, label: 'Developer' },
  { x: 82, y: 20, r: 6, label: 'Designer' },
  { x: 88, y: 66, r: 6, label: 'Mentor' },
  { x: 60, y: 88, r: 6, label: 'Founder' },
  { x: 14, y: 72, r: 6, label: 'Researcher' },
  { x: 36, y: 10, r: 3.5 },
  { x: 70, y: 40, r: 3.5 },
  { x: 30, y: 52, r: 3.5 },
  { x: 40, y: 80, r: 3.5 },
  { x: 94, y: 42, r: 3 },
  { x: 6, y: 46, r: 3 },
]
const edges = [
  [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [1, 6], [6, 2], [2, 7], [7, 3], [3, 10], [4, 9], [9, 5], [5, 11], [11, 1], [8, 0], [8, 5], [7, 0],
]

function CommunityGraph() {
  return (
    <div className="relative aspect-square w-full">
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
        <defs>
          <linearGradient id="edge" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#5b8cff" />
            <stop offset="1" stopColor="#a77bff" />
          </linearGradient>
          <radialGradient id="core">
            <stop offset="0" stopColor="#7df9ff" />
            <stop offset="1" stopColor="#5b5cff" />
          </radialGradient>
        </defs>
        {edges.map(([a, b], i) => (
          <motion.line
            key={i}
            x1={nodes[a].x}
            y1={nodes[a].y}
            x2={nodes[b].x}
            y2={nodes[b].y}
            stroke="url(#edge)"
            strokeWidth="0.35"
            strokeOpacity="0.55"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.2, delay: 0.05 * i, ease: 'easeOut' }}
          />
        ))}
        {nodes.map((n, i) => (
          <motion.circle
            key={i}
            cx={n.x}
            cy={n.y}
            r={n.r / 2}
            fill={n.core ? 'url(#core)' : n.label ? '#1c2648' : '#47527a'}
            stroke={n.label ? 'rgba(141,180,255,0.6)' : 'none'}
            strokeWidth="0.4"
            initial={{ scale: 0 }}
            whileInView={{ scale: 1 }}
            viewport={{ once: true }}
            transition={{ type: 'spring', stiffness: 200, damping: 14, delay: 0.3 + i * 0.05 }}
          />
        ))}
      </svg>
      {nodes
        .filter((n) => n.label)
        .map((n) => (
          <span
            key={n.label}
            className={`absolute -translate-x-1/2 translate-y-3 rounded-full px-2.5 py-1 font-mono text-[0.62rem] tracking-wider whitespace-nowrap uppercase sm:text-[0.68rem] ${
              n.core ? 'bg-brand text-white shadow-glow' : 'glass text-ink-300'
            }`}
            style={{ left: `${n.x}%`, top: `${n.y}%` }}
          >
            {n.label}
          </span>
        ))}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
        <span className="absolute inset-0 animate-pulse-ring rounded-full bg-volt-400/40" />
      </div>
    </div>
  )
}

export function Community() {
  return (
    <section id="community" aria-labelledby="community-title" className="relative overflow-hidden bg-ink-950 py-24 sm:py-32">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-grid mask-radial opacity-40" />
      <div aria-hidden className="pointer-events-none absolute top-0 right-0 size-[34rem] rounded-full bg-plasma-600/20 blur-[140px]" />

      <Container className="relative">
        <div className="grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
          <div>
            <SectionHeading
              index="04"
              eyebrow="Our Community"
              tone="dark"
              title={
                <span id="community-title">
                  Why join <span className="text-gradient">GigTrix?</span>
                </span>
              }
              description="GigTrix is where curious minds find their people. Learn from peers, collaborate across disciplines and grow a network that lasts well beyond graduation."
            />
          </div>
          <Reveal delay={0.1} className="mx-auto w-full max-w-md pt-6 lg:max-w-lg">
            <CommunityGraph />
          </Reveal>
        </div>

        <motion.ul
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-60px' }}
          className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {community.reasons.map((r) => (
            <motion.li key={r.title} variants={rise}>
              <SpotlightCard className="group glass h-full rounded-3xl p-6 transition-all duration-500 hover:-translate-y-1 hover:border-white/20 sm:p-7">
                <span className="grid size-11 place-items-center rounded-xl bg-white/[0.06] text-electric-300 ring-1 ring-white/10 transition-colors duration-500 group-hover:bg-brand group-hover:text-white">
                  <Icon name={r.icon} className="size-5" strokeWidth={1.75} />
                </span>
                <h3 className="mt-6 text-lg font-semibold tracking-tight text-white">{r.title}</h3>
                <p className="mt-2 text-[0.92rem] leading-relaxed text-ink-400">{r.text}</p>
              </SpotlightCard>
            </motion.li>
          ))}
        </motion.ul>

        {/* Benefits + CTA */}
        <Reveal className="mt-6">
          <div className="border-gradient relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-ink-800 via-ink-900 to-ink-950 p-8 sm:p-12 lg:p-14">
            <div aria-hidden className="absolute -right-24 -bottom-24 size-96 rounded-full bg-brand opacity-30 blur-[100px]" />
            <div aria-hidden className="absolute top-0 right-0 hidden h-full w-1/2 bg-dots opacity-30 mask-radial lg:block" />
            <div className="relative grid gap-10 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-5">
                <p className="font-mono text-xs tracking-[0.2em] text-electric-300 uppercase">Member benefits</p>
                <h3 className="mt-4 text-3xl leading-tight font-semibold text-white sm:text-4xl">
                  Become a Part of <span className="text-gradient">GigTrix.</span>
                </h3>
                <p className="mt-4 text-ink-300">
                  Membership is open to students, developers, designers and creators at every level. Bring your
                  curiosity — we&apos;ll bring the opportunities.
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <Button size="lg" onClick={joinCommunity}>
                    Become a Part of GigTrix <ArrowUpRight className="size-4" />
                  </Button>
                  <LogoMark className="hidden size-10 sm:block" />
                </div>
              </div>
              <ul className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
                {community.benefits.map((b) => (
                  <li key={b} className="flex items-start gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4 text-[0.93rem]">
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-volt-400/15 text-volt-400">
                      <Check className="size-3" strokeWidth={3} />
                    </span>
                    <span className="text-ink-300">{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  )
}
