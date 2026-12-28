import { cn } from '../../lib/cn'

const STATUS_STYLES = {
  pending: 'border-amber-400/30 bg-amber-500/10 text-amber-300',
  approved: 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300',
  verified: 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300',
  rejected: 'border-rose-400/30 bg-rose-500/10 text-rose-300',
  flagged: 'border-rose-400/30 bg-rose-500/15 text-rose-300',
  important: 'border-electric-400/30 bg-electric-500/15 text-electric-300',
  normal: 'border-white/10 bg-white/[0.05] text-ink-300',
}

export function StatusBadge({ status, label }) {
  const key = String(status || 'pending').toLowerCase()
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[0.65rem] font-medium capitalize',
        STATUS_STYLES[key] || STATUS_STYLES.normal,
      )}
    >
      <span
        className={cn(
          'size-1.5 rounded-full',
          key === 'approved' || key === 'verified'
            ? 'bg-emerald-400'
            : key === 'pending'
              ? 'bg-amber-400'
              : key === 'rejected' || key === 'flagged'
                ? 'bg-rose-400'
                : 'bg-electric-400',
        )}
      />
      {label || status}
    </span>
  )
}

export function StatCard({ icon: Icon, label, value, subtext, accent = 'text-electric-300 bg-electric-500/10 border-electric-400/20' }) {
  return (
    <div className="rounded-2xl border border-white/[0.08] bg-ink-900/80 p-5 transition hover:border-white/15">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[0.66rem] tracking-[0.14em] text-ink-400 uppercase">{label}</p>
          <p className="mt-2 font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            {value}
          </p>
          {subtext && <p className="mt-1 text-xs text-ink-400">{subtext}</p>}
        </div>
        {Icon && (
          <span className={cn('grid size-10 shrink-0 place-items-center rounded-xl border', accent)}>
            <Icon className="size-5" />
          </span>
        )}
      </div>
    </div>
  )
}

export function EmptyState({ icon: Icon, title, description }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-12 text-center">
      {Icon && (
        <span className="grid size-12 place-items-center rounded-2xl bg-white/[0.05] text-ink-400">
          <Icon className="size-6" />
        </span>
      )}
      <p className="mt-3 font-display text-sm font-semibold text-white">{title}</p>
      {description && <p className="mt-1 max-w-sm text-xs text-ink-400">{description}</p>}
    </div>
  )
}
