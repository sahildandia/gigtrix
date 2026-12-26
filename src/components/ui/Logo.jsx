import { useId } from 'react'
import { cn } from '../../lib/cn'

/**
 * GigTrix logomark — a "G" drawn as a connection path that resolves into a node,
 * symbolising Connect → Create → Collaborate.
 */
export function LogoMark({ className = 'size-9', glow = false }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className={cn(
        'block shrink-0',
        className,
        glow && 'drop-shadow-[0_6px_24px_rgba(91,92,255,0.55)]',
      )}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`lg-${id}`} x1="6" y1="4" x2="60" y2="62" gradientUnits="userSpaceOnUse">
          <stop stopColor="#2F6BFF" />
          <stop offset="0.55" stopColor="#5B5CFF" />
          <stop offset="1" stopColor="#9B4DFF" />
        </linearGradient>
        <linearGradient id={`hl-${id}`} x1="0" y1="0" x2="0" y2="64" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fff" stopOpacity="0.35" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill={`url(#lg-${id})`} />
      <rect x="0.5" y="0.5" width="63" height="63" rx="15.5" stroke={`url(#hl-${id})`} />
      <path
        d="M44.5 21.5A15 15 0 1 0 47 33H33"
        stroke="#fff"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="44.5" cy="21.5" r="4.5" fill="#fff" />
      <circle cx="33" cy="33" r="3.6" fill="#7DF9FF" />
    </svg>
  )
}

export function Logo({ tone = 'light', className, markClassName = 'size-8 sm:size-9' }) {
  return (
    <span className={cn('inline-flex shrink-0 items-center gap-2 sm:gap-2.5', className)}>
      <LogoMark className={markClassName} />
      <span
        className={cn(
          'inline-block font-display text-[1.2rem] leading-none font-semibold tracking-[-0.04em] whitespace-nowrap sm:text-[1.35rem]',
          tone === 'light' ? 'text-white' : 'text-ink-950',
        )}
      >
        Gig
        <span
          className={cn(
            'inline-block bg-clip-text text-transparent',
            tone === 'light'
              ? 'bg-[linear-gradient(100deg,#7aa5ff_0%,#8f7bff_55%,#c08bff_100%)]'
              : 'bg-[linear-gradient(100deg,#1e50e6_0%,#5b5cff_50%,#7433f0_100%)]',
          )}
        >
          Trix
        </span>
      </span>
    </span>
  )
}
