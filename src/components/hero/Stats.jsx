import { useEffect, useRef, useState } from 'react'
import { animate, useInView } from 'framer-motion'
import { stats } from '../../data/site'
import { cn } from '../../lib/cn'

function Counter({ value, suffix = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-40px' })
  const [n, setN] = useState(0)

  useEffect(() => {
    if (!inView) return
    const controls = animate(0, value, {
      duration: 1.8,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setN(Math.round(v)),
    })
    return () => controls.stop()
  }, [inView, value])

  return (
    <span ref={ref} className="tabular-nums">
      {n.toLocaleString()}
      <span className="text-gradient">{suffix}</span>
    </span>
  )
}

/** Editable statistics band — values live in src/data/site.js. */
export function Stats({ className }) {
  return (
    <div className={className}>
      <dl className="glass grid grid-cols-2 overflow-hidden rounded-2xl sm:rounded-3xl lg:grid-cols-4">
        {stats.items.map((s, i) => (
          <div
            key={s.label}
            className={cn(
              'relative flex flex-col-reverse px-4 py-4 sm:px-8 sm:py-7',
              i % 2 === 1 && 'border-l border-white/[0.07]',
              i >= 2 && 'border-t border-white/[0.07] lg:border-t-0',
              i === 2 && 'lg:border-l',
            )}
          >
            <dt className="mt-1 text-[0.75rem] leading-snug text-ink-400 sm:text-sm">{s.label}</dt>
            <dd className="font-display text-[1.65rem] font-semibold tracking-tight text-white sm:text-[2.5rem]">
              <Counter value={s.value} suffix={s.suffix} />
            </dd>
          </div>
        ))}
      </dl>
      {stats.isSample && (
        <p className="mt-3 text-center font-mono text-[0.65rem] tracking-wider text-ink-500 uppercase">
          Sample figures · edit in src/data/site.js
        </p>
      )}
    </div>
  )
}
