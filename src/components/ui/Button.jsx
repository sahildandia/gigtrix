import { cn } from '../../lib/cn'

const base =
  'group relative inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium tracking-[-0.01em] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] disabled:pointer-events-none disabled:opacity-60 active:scale-[0.98]'

const variants = {
  /* Signature gradient with glow */
  primary:
    'bg-brand text-white shadow-glow hover:shadow-glow-lg hover:-translate-y-0.5 before:absolute before:inset-0 before:rounded-full before:bg-[linear-gradient(110deg,transparent_25%,rgba(255,255,255,0.28)_50%,transparent_75%)] before:bg-[length:250%_100%] before:opacity-0 hover:before:opacity-100 hover:before:animate-shimmer',
  /* Frosted glass, for dark backgrounds */
  glass: 'glass text-white hover:bg-white/10 hover:-translate-y-0.5',
  /* Solid ink, for light backgrounds */
  dark: 'bg-ink-950 text-white hover:bg-ink-800 hover:-translate-y-0.5 shadow-[0_10px_30px_-12px_rgba(5,8,22,0.6)]',
  /* Outline, for light backgrounds */
  outline: 'border border-ink-950/15 bg-white text-ink-950 hover:border-ink-950/30 hover:-translate-y-0.5',
  /* White solid, for dark/brand backgrounds */
  white: 'bg-white text-ink-950 hover:bg-mist-100 hover:-translate-y-0.5',
}

const sizes = {
  sm: 'h-9 px-4 text-sm',
  md: 'h-11 px-5 text-[0.95rem]',
  lg: 'h-13 px-7 text-base',
}

/**
 * Renders an <a> when `href` is supplied, otherwise a <button>.
 */
export function Button({ variant = 'primary', size = 'md', href, className, children, ...props }) {
  const classes = cn(base, variants[variant], sizes[size], className)
  const content = <span className="relative z-10 inline-flex items-center gap-2">{children}</span>

  if (href) {
    const external = /^https?:\/\//.test(href)
    return (
      <a href={href} className={classes} {...(external && { target: '_blank', rel: 'noopener noreferrer' })} {...props}>
        {content}
      </a>
    )
  }
  return (
    <button type="button" className={classes} {...props}>
      {content}
    </button>
  )
}
