import { useEffect, useRef } from 'react'

/**
 * Animated "constellation" — drifting nodes that link when close and lean toward the pointer.
 * Pauses when off-screen or when the tab is hidden; renders a single static frame for reduced motion.
 */
export function NetworkCanvas({ className }) {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let w = 0
    let h = 0
    let nodes = []
    let raf = 0
    let running = false
    const pointer = { x: -9999, y: -9999 }
    const LINK = 140

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const rect = canvas.getBoundingClientRect()
      w = rect.width
      h = rect.height
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = w < 640 ? Math.min(26, Math.max(16, Math.floor((w * h) / 18000))) : Math.min(72, Math.max(28, Math.floor((w * h) / 18000)))
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        r: Math.random() * 1.4 + 0.6,
        hue: Math.random() < 0.6 ? '244,244,245' : Math.random() < 0.85 ? '251,146,60' : '252,211,77',
      }))
    }

    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i]
        if (!reduce) {
          // gentle pull toward pointer
          const dxp = pointer.x - a.x
          const dyp = pointer.y - a.y
          const dp = Math.hypot(dxp, dyp)
          if (dp < 180) {
            a.vx += (dxp / dp) * 0.012
            a.vy += (dyp / dp) * 0.012
          }
          a.vx *= 0.985
          a.vy *= 0.985
          const speed = Math.hypot(a.vx, a.vy)
          if (speed < 0.08) {
            a.vx += (Math.random() - 0.5) * 0.04
            a.vy += (Math.random() - 0.5) * 0.04
          }
          a.x += a.vx
          a.y += a.vy
          if (a.x < -20) a.x = w + 20
          if (a.x > w + 20) a.x = -20
          if (a.y < -20) a.y = h + 20
          if (a.y > h + 20) a.y = -20
        }
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j]
          const dx = a.x - b.x
          const dy = a.y - b.y
          const d = dx * dx + dy * dy
          if (d < LINK * LINK) {
            const alpha = (1 - Math.sqrt(d) / LINK) * 0.14
            ctx.strokeStyle = `rgba(255,255,255,${alpha})`
            ctx.lineWidth = 0.7
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.stroke()
          }
        }
        ctx.fillStyle = `rgba(${a.hue},0.55)`
        ctx.beginPath()
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    const loop = () => {
      draw()
      raf = requestAnimationFrame(loop)
    }
    const start = () => {
      if (running || reduce) return
      running = true
      raf = requestAnimationFrame(loop)
    }
    const stop = () => {
      running = false
      cancelAnimationFrame(raf)
    }

    resize()
    draw()

    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()))
    io.observe(canvas)
    const ro = new ResizeObserver(() => {
      resize()
      draw()
    })
    ro.observe(canvas)
    const onVis = () => (document.hidden ? stop() : start())
    document.addEventListener('visibilitychange', onVis)
    const onMove = (e) => {
      const r = canvas.getBoundingClientRect()
      pointer.x = e.clientX - r.left
      pointer.y = e.clientY - r.top
    }
    const onLeave = () => {
      pointer.x = -9999
      pointer.y = -9999
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)

    return () => {
      stop()
      io.disconnect()
      ro.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return <canvas ref={ref} aria-hidden="true" className={className} />
}
