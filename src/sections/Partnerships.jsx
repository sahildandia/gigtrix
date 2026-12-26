import { motion } from 'framer-motion'
import { ArrowUpRight, Mail } from 'lucide-react'
import { partnerAudiences, partnershipTypes } from '../data/content'
import { site } from '../data/site'
import { openContact } from '../lib/actions'
import { Button } from '../components/ui/Button'
import { Container } from '../components/ui/Container'
import { Icon } from '../components/ui/Icon'
import { Reveal, rise, stagger } from '../components/ui/Reveal'
import { SectionHeading } from '../components/ui/SectionHeading'
import { SpotlightCard } from '../components/ui/SpotlightCard'

export function Partnerships() {
  return (
    <section id="partnerships" aria-labelledby="partner-title" className="relative overflow-hidden bg-white py-16 text-ink-950 sm:py-24 lg:py-28">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[28rem] bg-grid-light mask-fade-b opacity-50" />

      <Container className="relative">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-10">
          <SectionHeading
            className="lg:col-span-7"
            index="05"
            eyebrow="Partnerships"
            title={
              <span id="partner-title">
                Shape the next generation of <span className="text-gradient-dark">tech talent.</span>
              </span>
            }
            description="We collaborate with organisations that share our belief in hands-on learning and open opportunity. Together, we create experiences that matter to students — and deliver real value to partners."
          />
          <Reveal delay={0.15} className="lg:col-span-5 lg:justify-self-end">
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Button variant="dark" size="lg" onClick={() => openContact('partnership', 'Partnership inquiry')} className="w-full sm:w-auto">
                Partner With Us <ArrowUpRight className="size-4" />
              </Button>
              <Button variant="outline" size="lg" href={`mailto:${site.partnershipsEmail}`} className="w-full sm:w-auto">
                <Mail className="size-4" /> Email us
              </Button>
            </div>
          </Reveal>
        </div>

        {/* Who we partner with */}
        <div className="mt-10 sm:mt-16">
          <Reveal>
            <p className="font-mono text-xs tracking-[0.2em] text-ink-400 uppercase">Who we work with</p>
          </Reveal>
          <motion.ul
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 'some' }}
            className="mt-5 grid overflow-hidden rounded-3xl border border-ink-950/[0.07] bg-ink-950/[0.07] sm:mt-6 sm:grid-cols-2 sm:rounded-[2rem] lg:grid-cols-3"
            style={{ gap: '1px' }}
          >
            {partnerAudiences.map((p) => (
              <motion.li key={p.title} variants={rise} className="group relative bg-white p-5 transition-colors duration-500 hover:bg-mist-50 sm:p-8">
                <div className="flex items-start gap-4 sm:gap-5">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-mist-100 text-ink-950 transition-all duration-500 group-hover:bg-brand group-hover:text-white group-hover:shadow-glow sm:size-12 sm:rounded-2xl">
                    <Icon name={p.icon} className="size-5" strokeWidth={1.75} />
                  </span>
                  <div>
                    <h3 className="text-base font-semibold tracking-tight sm:text-lg">{p.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-ink-500 sm:mt-1.5 sm:text-[0.93rem]">{p.text}</p>
                  </div>
                </div>
              </motion.li>
            ))}
          </motion.ul>
        </div>

        {/* Ways to collaborate */}
        <div className="relative mt-6 overflow-hidden rounded-3xl bg-ink-950 p-5 sm:rounded-[2rem] sm:p-10 lg:p-12">
          <div aria-hidden className="absolute inset-0 bg-grid mask-radial opacity-40" />
          <div aria-hidden className="absolute -top-32 left-1/4 size-96 rounded-full bg-electric-600/[0.1] blur-[110px]" />
          <div aria-hidden className="absolute -right-20 -bottom-32 size-96 rounded-full bg-plasma-600/[0.08] blur-[110px]" />

          <div className="relative">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono text-xs tracking-[0.2em] text-electric-300 uppercase">Ways to collaborate</p>
                <h3 className="mt-3 max-w-xl text-2xl leading-tight font-semibold text-white sm:text-4xl">
                  Flexible partnerships, built around your goals.
                </h3>
              </div>
            </div>

            <motion.ul
              variants={stagger}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 'some' }}
              className="mt-8 grid gap-3.5 sm:mt-10 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4"
            >
              {partnershipTypes.map((t, i) => (
                <motion.li key={t.title} variants={rise}>
                  <SpotlightCard className="group glass flex h-full flex-col rounded-2xl p-5 transition-all duration-500 hover:-translate-y-1 hover:border-white/20 sm:rounded-3xl sm:p-6">
                    <div className="flex items-center justify-between">
                      <span className="grid size-10 place-items-center rounded-xl bg-brand text-white shadow-glow sm:size-11">
                        <Icon name={t.icon} className="size-5" strokeWidth={1.75} />
                      </span>
                      <span className="font-mono text-xs text-ink-500">0{i + 1}</span>
                    </div>
                    <h4 className="mt-5 text-base font-semibold tracking-tight text-white sm:mt-6 sm:text-lg">{t.title}</h4>
                    <p className="mt-2 text-sm leading-relaxed text-ink-400 sm:text-[0.92rem]">{t.text}</p>
                    <button
                      type="button"
                      onClick={() => openContact('partnership', t.title)}
                      className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-medium text-electric-300 transition-colors hover:text-white sm:pt-6"
                    >
                      Discuss this <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </button>
                  </SpotlightCard>
                </motion.li>
              ))}
            </motion.ul>

            <div className="mt-8 flex flex-col items-start justify-between gap-5 border-t border-white/10 pt-6 sm:mt-10 sm:gap-6 sm:pt-8 md:flex-row md:items-center">
              <p className="max-w-xl text-sm text-ink-300 sm:text-base">
                Have an idea that doesn&apos;t fit a box? We love custom collaborations — let&apos;s build something
                meaningful together.
              </p>
              <Button size="lg" variant="white" onClick={() => openContact('partnership', 'Partnership inquiry')} className="w-full sm:w-auto">
                Partner With Us <ArrowUpRight className="size-4" />
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}
