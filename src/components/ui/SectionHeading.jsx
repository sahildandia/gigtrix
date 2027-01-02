import { cn } from '../../lib/cn'
import { Reveal } from './Reveal'

/**
 * Section heading with the GigTrix "index label" eyebrow, e.g.  ● 02 — What we offer
 */
export function SectionHeading({ index, eyebrow, title, description, align = 'left', tone = 'light', as: HeadingTag = 'h2', className, children }) {
  const dark = tone === 'dark'
  return (
    <div className={cn('max-w-3xl', align === 'center' && 'mx-auto text-center', className)}>
      <Reveal>
        <Eyebrow index={index} tone={tone} className={align === 'center' ? 'justify-center' : ''}>
          {eyebrow}
        </Eyebrow>
      </Reveal>
      <Reveal delay={0.05}>
        <HeadingTag
          className={cn(
            'mt-3.5 text-[1.75rem] leading-[1.14] font-semibold sm:mt-5 sm:text-5xl sm:leading-[1.08] lg:text-[3.3rem]',
            dark ? 'text-white' : 'text-ink-950',
          )}
        >
          {title}
        </HeadingTag>
      </Reveal>
      {description && (
        <Reveal delay={0.1}>
          <p className={cn('mt-3.5 text-[0.95rem] leading-relaxed sm:mt-5 sm:text-lg', dark ? 'text-ink-300' : 'text-ink-500')}>
            {description}
          </p>
        </Reveal>
      )}
      {children}
    </div>
  )
}

export function Eyebrow({ index, tone = 'light', className, children }) {
  const dark = tone === 'dark'
  return (
    <div
      className={cn(
        'inline-flex items-center gap-3 font-mono text-[0.72rem] font-medium tracking-[0.18em] uppercase',
        dark ? 'text-electric-300' : 'text-electric-600',
        className,
      )}
    >
      <span className="size-2 shrink-0 rounded-full bg-brand" />
      {index && <span className={dark ? 'text-ink-400' : 'text-ink-400'}>{index}</span>}
      {index && <span className={cn('h-px w-6', dark ? 'bg-white/20' : 'bg-ink-950/15')} />}
      <span>{children}</span>
    </div>
  )
}
