import { focusAreas } from '../data/content'

/** Infinite marquee of community focus areas. */
export function Marquee() {
  const items = [...focusAreas, ...focusAreas]
  return (
    <section aria-label="Focus areas" className="relative border-y border-white/[0.06] bg-ink-950 py-6">
      <div className="mask-fade-x flex overflow-hidden">
        <ul className="flex shrink-0 animate-marquee items-center gap-10 pr-10 hover:[animation-play-state:paused]">
          {items.map((t, i) => (
            <li key={i} aria-hidden={i >= focusAreas.length} className="flex items-center gap-10 whitespace-nowrap">
              <span className="font-display text-lg font-medium tracking-tight text-ink-300 sm:text-xl">{t}</span>
              <svg viewBox="0 0 24 24" className="size-4 text-electric-400/70" fill="currentColor" aria-hidden="true">
                <path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" />
              </svg>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
