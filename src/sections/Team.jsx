import { motion } from 'framer-motion'
import { Plus, User } from 'lucide-react'
import { team } from '../data/content'
import { openContact } from '../lib/actions'
import { Container } from '../components/ui/Container'
import { rise, stagger } from '../components/ui/Reveal'
import { SectionHeading } from '../components/ui/SectionHeading'
import { SocialIcon } from '../components/ui/SocialIcon'

function initials(name) {
  return name
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

function MemberCard({ m }) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-ink-950/[0.07] bg-white p-3 shadow-card transition-all duration-500 hover:-translate-y-1 hover:shadow-card-hover">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[1.25rem] bg-ink-900">
        {m.photo ? (
          <>
            <img
              src={m.photo}
              alt={`Portrait of ${m.name}`}
              loading="lazy"
              decoding="async"
              width="400"
              height="500"
              className={`size-full object-cover object-top transition-transform duration-700 group-hover:scale-105 ${
                m.imgClass ?? ''
              }`}
            />
            {/* Consistent branded corner badge */}
            <div className="pointer-events-none absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-ink-950/65 px-2.5 py-1 backdrop-blur-md">
              <span className="size-1.5 rounded-full bg-brand" />
              <span className="font-mono text-[0.6rem] font-medium tracking-[0.16em] text-white/90 uppercase">
                GigTrix
              </span>
            </div>
          </>
        ) : (
          <div className="relative grid size-full place-items-center">
            <div aria-hidden className="absolute inset-0 bg-grid opacity-60" />
            <div aria-hidden className="absolute -top-10 -right-10 size-40 rounded-full bg-plasma-600/50 blur-[50px]" />
            <div aria-hidden className="absolute -bottom-10 -left-10 size-40 rounded-full bg-electric-600/50 blur-[50px]" />
            <div className="glass relative grid size-24 place-items-center rounded-full">
              {m.isPlaceholder ? (
                <User className="size-10 text-ink-300" strokeWidth={1.5} />
              ) : (
                <span className="font-display text-3xl font-semibold text-white">{initials(m.name)}</span>
              )}
            </div>
          </div>
        )}
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink-950/70 to-transparent" />
        {m.linkedin && (
          <a
            href={m.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${m.name} on LinkedIn`}
            className="absolute right-3 bottom-3 grid size-10 place-items-center rounded-full bg-white text-ink-950 shadow-lg transition-all duration-300 hover:bg-brand hover:text-white sm:translate-y-2 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100"
          >
            <SocialIcon name="linkedin" />
          </a>
        )}
      </div>
      <div className="flex flex-1 flex-col px-3 pt-5 pb-3">
        <h3 className="text-lg font-semibold tracking-tight text-ink-950">{m.name}</h3>
        <p className="mt-0.5 font-mono text-[0.72rem] tracking-wider text-electric-600 uppercase">{m.role}</p>
        <p className="mt-3 text-[0.9rem] leading-relaxed text-ink-500">{m.bio}</p>
      </div>
    </article>
  )
}

export function Team({ index = '06', headingAs = 'h2' }) {
  const hasPlaceholders = team.some((m) => m.isPlaceholder)

  return (
    <section id="team" aria-labelledby="team-title" className="relative overflow-hidden bg-mist-50 py-16 text-ink-950 sm:py-24 lg:py-28">
      <div aria-hidden className="pointer-events-none absolute -right-40 bottom-0 size-[30rem] rounded-full bg-electric-400/[0.07] blur-[120px]" />
      <Container className="relative">
        <SectionHeading
          index={index}
          as={headingAs}
          eyebrow="Our Team"
          align="center"
          title={
            <span id="team-title">
              The people <span className="text-gradient-dark">behind GigTrix.</span>
            </span>
          }
          description="A team of builders, organisers and community leaders working to open doors for the next generation of innovators."
        />

        <motion.ul
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 'some' }}
          className={`mx-auto mt-10 grid gap-5 sm:mt-16 sm:grid-cols-2 sm:gap-6 ${
            team.length === 3 ? 'max-w-5xl lg:grid-cols-3' : 'lg:grid-cols-4'
          }`}
        >
          {team.map((m, i) => (
            <motion.li key={`${m.name}-${i}`} variants={rise}>
              <MemberCard m={m} />
            </motion.li>
          ))}
        </motion.ul>

        <div className="mt-10 flex flex-col items-center gap-3 text-center">
          <button
            type="button"
            onClick={() => openContact('general', 'I’d like to join the GigTrix team')}
            className="group inline-flex items-center gap-2 rounded-full border border-ink-950/10 bg-white px-4 py-2.5 text-xs font-medium text-ink-700 shadow-card transition hover:border-electric-500/30 hover:text-ink-950 sm:px-5 sm:text-sm"
          >
            <span className="grid size-5 place-items-center rounded-full bg-brand text-white transition-transform group-hover:rotate-90">
              <Plus className="size-3" strokeWidth={3} />
            </span>
            Want to help build GigTrix? Join the team
          </button>
          {hasPlaceholders && (
            <p className="font-mono text-[0.65rem] tracking-wider text-ink-400 uppercase">
              Placeholder profiles · edit in src/data/content.js
            </p>
          )}
        </div>
      </Container>
    </section>
  )
}
