import { useCallback } from 'react'
import { cn } from '../../lib/cn'

/** Card with a soft radial spotlight that follows the pointer. */
export function SpotlightCard({ as: Cmp = 'div', className, children, ...props }) {
  const onMove = useCallback((e) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
  }, [])
  return (
    <Cmp onPointerMove={onMove} className={cn('spotlight', className)} {...props}>
      {children}
    </Cmp>
  )
}
