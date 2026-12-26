import { motion } from 'framer-motion'
import { Check, Eye, Target } from 'lucide-react'
import { about } from '../data/content'
import { Container } from '../components/ui/Container'
import { Reveal, rise, stagger } from '../components/ui/Reveal'
import { SectionHeading } from '../components/ui/SectionHeading'
import { LogoMark } from '../components/ui/Logo'

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="relative overflow-hidden bg-white py-24 text-ink-950 sm:py-32">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[32rem] bg-grid-light mask-fade-b opacity-60" />
      <div aria-hidden className="pointer-events-none absolute -top-32 right-[-10rem] size-[30rem] rounded-full bg-plasma-400/15 blur-[120px]" />

      <Container className="relative">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <SectionHeading
              index="01"
              eyebrow="About GigTrix"
              title={
                <span id="about-title">
                  More Than a Community. <span className="text-gradient-dark">A Launchpad for Innovation.</span>
                </span>
              }
            />
            <Reveal delay={0.12}>
              <div className="mt-7 space-y-5 text-lg leading-relaxed text-ink-500">
                <p>
                  GigTrix brings together students, developers, innovators and creators who believe the best way to
                  learn is to <strong className="font-semibold text-ink-950">build — together</strong>.
                </p>
                <p>
                  We bridge the gap between classrooms and industry through hackathons, workshops, events and real
                  opportunities — giving every member the exposure, skills and network to turn ideas into impact.
                </p>
              </div>
            </Reveal>

            <motion.ul
              variants={stagger}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: '-60px' }}
              className="mt-9 grid gap-3 sm:grid-cols-2"
            >
              {about.values.map((v) => (
                <motion.li key={v} variants={rise} className="flex items-start gap-3 text-[0.95rem] text-ink-700">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-brand">
                    <Check className="size-3 text-white" strokeWidth={3} />
                  </span>
                  {v}
                </motion.li>
              ))}
            </motion.ul>
          </div>

          {/* Mission & Vision */}
          <div className="grid gap-5 lg:col-span-6 lg:pt-10">
            <Reveal>
              <article className="group relative overflow-hidden rounded-4xl bg-ink-950 p-8 text-white shadow-glow-lg sm:p-10">
                <div aria-hidden className="absolute inset-0 bg-dots opacity-40 mask-radial" />
                <div aria-hidden className="absolute -top-24 -right-24 size-64 rounded-full bg-brand opacity-40 blur-[80px] transition-opacity duration-700 group-hover:opacity-70" />
                <div className="relative">
                  <div className="flex items-center justify-between">
                    <span className="grid size-12 place-items-center rounded-2xl bg-brand shadow-glow">
                      <Target className="size-6" />
                    </span>
                    <span className="font-mono text-xs tracking-[0.2em] text-ink-400 uppercase">Our Mission</span>
                  </div>
                  <p className="mt-8 font-display text-2xl leading-snug font-medium tracking-tight sm:text-[1.7rem]">
                    {about.mission}
                  </p>
                </div>
              </article>
            </Reveal>
            <Reveal delay={0.1}>
              <article className="group relative overflow-hidden rounded-4xl border border-ink-950/[0.07] bg-mist-50 p-8 sm:p-10">
                <div aria-hidden className="absolute -bottom-20 -left-16 size-56 rounded-full bg-electric-400/20 blur-[70px] transition-opacity duration-700 group-hover:opacity-100" />
                <div className="relative">
                  <div className="flex items-center justify-between">
                    <span className="grid size-12 place-items-center rounded-2xl bg-white text-electric-600 shadow-card ring-1 ring-ink-950/5">
                      <Eye className="size-6" />
                    </span>
                    <span className="font-mono text-xs tracking-[0.2em] text-ink-400 uppercase">Our Vision</span>
                  </div>
                  <p className="mt-8 font-display text-2xl leading-snug font-medium tracking-tight text-ink-950 sm:text-[1.7rem]">
                    {about.vision}
                  </p>
                </div>
              </article>
            </Reveal>
          </div>
        </div>

        {/* Connect → Create → Collaborate */}
        <div className="relative mt-24">
          <Reveal>
            <div className="flex items-center gap-4">
              <LogoMark className="size-8" />
              <p className="font-mono text-xs tracking-[0.2em] text-ink-400 uppercase">What we stand for</p>
            </div>
          </Reveal>
          <div className="relative mt-10 grid gap-10 md:grid-cols-3 md:gap-8">
            {/* connecting line */}
            <motion.div
              aria-hidden
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, margin: '-100px' }}
              transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
              className="absolute top-6 right-[16%] left-[16%] hidden h-px origin-left bg-gradient-to-r from-electric-500 via-plasma-500 to-volt-500 md:block"
            />
            {about.pillars.map((p, i) => (
              <Reveal key={p.key} delay={0.15 * i} className="relative md:text-center">
                <div className="relative flex items-center gap-5 md:flex-col md:gap-0">
                  <span className="relative z-10 grid size-12 shrink-0 place-items-center rounded-full bg-white font-mono text-sm font-semibold text-ink-950 shadow-card ring-1 ring-ink-950/10">
                    <span className="absolute inset-1 rounded-full bg-brand opacity-0 transition-opacity" />
                    0{i + 1}
                  </span>
                  <h3 className="font-display text-3xl font-semibold tracking-tight md:mt-6 sm:text-4xl">
                    {p.title}
                    <span className="text-gradient-dark">.</span>
                  </h3>
                </div>
                <p className="mt-3 max-w-sm text-ink-500 md:mx-auto">{p.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </Container>
    </section>
  )
}
