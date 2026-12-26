import { motion } from 'framer-motion'
import { Bell, Braces, CodeXml, Cpu, GitBranch, Lightbulb, Rocket, Sparkles, Trophy, Users } from 'lucide-react'
import { LogoMark } from '../ui/Logo'

const ease = [0.16, 1, 0.3, 1]

/* Chips orbiting on each ring. angle in degrees, 0 = top. */
const rings = [
  {
    size: '100%',
    duration: 70,
    chips: [
      { icon: CodeXml, angle: 20, tint: 'text-electric-300' },
      { icon: Trophy, angle: 140, tint: 'text-plasma-300' },
      { icon: Users, angle: 255, tint: 'text-volt-400' },
    ],
  },
  {
    size: '70%',
    duration: 50,
    reverse: true,
    chips: [
      { icon: Rocket, angle: 70, tint: 'text-plasma-300' },
      { icon: GitBranch, angle: 200, tint: 'text-electric-300' },
      { icon: Lightbulb, angle: 310, tint: 'text-volt-400' },
    ],
  },
  {
    size: '42%',
    duration: 36,
    chips: [
      { icon: Cpu, angle: 120, tint: 'text-electric-300' },
      { icon: Sparkles, angle: 300, tint: 'text-plasma-300' },
    ],
  },
]

function Ring({ size, duration, reverse, chips }) {
  const spin = reverse ? 'gx-spin-reverse' : 'gx-spin'
  const counter = reverse ? 'gx-spin' : 'gx-spin-reverse'
  return (
    <div
      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
      style={{ width: size, height: size }}
    >
      <div className="absolute inset-0 rounded-full border border-dashed border-white/[0.09]" />
      <div className="absolute inset-0" style={{ animation: `${spin} ${duration}s linear infinite` }}>
        {chips.map(({ icon: Ico, angle, tint }) => (
          <div key={angle} className="absolute inset-0" style={{ transform: `rotate(${angle}deg)` }}>
            <div
              className="absolute top-0 left-1/2"
              style={{ transform: `translate(-50%, -50%) rotate(${-angle}deg)` }}
            >
              <div style={{ animation: `${counter} ${duration}s linear infinite` }}>
                <div className="glass grid size-8 place-items-center rounded-xl shadow-[0_6px_24px_-8px_rgba(47,107,255,0.5)] sm:size-11 sm:rounded-2xl lg:size-12">
                  <Ico className={`size-3.5 sm:size-5 ${tint}`} strokeWidth={1.75} />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function Avatar({ i }) {
  const grads = [
    'from-electric-400 to-plasma-500',
    'from-plasma-400 to-volt-500',
    'from-volt-400 to-electric-500',
    'from-electric-300 to-plasma-400',
  ]
  return <span className={`inline-block size-7 rounded-full bg-gradient-to-br ring-2 ring-ink-900 ${grads[i % grads.length]}`} />
}

/** Hero illustration: a GigTrix orbit with floating community UI fragments. */
export function HeroVisual() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[19rem] pb-6 sm:max-w-[26rem] sm:pb-0 lg:max-w-[34rem]">
      {/* glow core */}
      <div aria-hidden className="absolute inset-[18%] rounded-full bg-brand opacity-30 blur-[60px] sm:blur-[80px]" />

      <motion.div
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.4, ease, delay: 0.2 }}
        className="absolute inset-[8%] sm:inset-[6%]"
        aria-hidden
      >
        {rings.map((r) => (
          <Ring key={r.size} {...r} />
        ))}

        {/* Core */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="relative grid size-[4.5rem] place-items-center rounded-2xl sm:size-24 sm:rounded-[1.75rem] lg:size-28">
            <span className="absolute inset-0 animate-pulse-ring rounded-2xl bg-electric-500/30 sm:rounded-[1.75rem]" />
            <div className="glass border-gradient grid size-full place-items-center rounded-2xl shadow-glow-lg sm:rounded-[1.75rem]">
              <LogoMark className="size-10 sm:size-14 lg:size-16" glow />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Floating fragment — code card */}
      <motion.div
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 1, ease, delay: 0.9 }}
        className="absolute top-[8%] -left-2 hidden sm:block lg:-left-10"
        aria-hidden
      >
        <div className="glass animate-float rounded-2xl p-4 shadow-2xl shadow-ink-950/50">
          <div className="mb-3 flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-white/20" />
            <span className="size-2 rounded-full bg-white/20" />
            <span className="size-2 rounded-full bg-white/20" />
            <Braces className="ml-auto size-3.5 text-ink-400" />
          </div>
          <pre className="font-mono text-[0.7rem] leading-relaxed text-ink-300">
            <span className="text-plasma-300">const</span> idea = <span className="text-volt-400">spark</span>();{'\n'}
            <span className="text-plasma-300">await</span> build(idea, {'{'}{'\n'}
            {'  '}team: <span className="text-electric-300">&apos;together&apos;</span>{'\n'}
            {'}'});
          </pre>
        </div>
      </motion.div>

      {/* Floating fragment — team card */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease, delay: 1.1 }}
        className="absolute -bottom-2 left-1/2 w-max -translate-x-1/2 sm:right-0 sm:bottom-[14%] sm:left-auto sm:translate-x-0 lg:-right-6"
        aria-hidden
      >
        <div className="glass animate-float-delayed flex items-center gap-2.5 rounded-2xl py-2.5 pr-3.5 pl-2.5 shadow-2xl shadow-ink-950/50 sm:gap-3 sm:py-3 sm:pr-4 sm:pl-3">
          <div className="flex -space-x-2">
            {[0, 1, 2, 3].map((i) => (
              <Avatar key={i} i={i} />
            ))}
          </div>
          <div className="whitespace-nowrap">
            <p className="text-[0.74rem] font-semibold text-white sm:text-[0.78rem]">Team formed</p>
            <p className="text-[0.65rem] text-ink-400 sm:text-[0.7rem]">Ready to build</p>
          </div>
        </div>
      </motion.div>

      {/* Floating fragment — notification */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease, delay: 1.3 }}
        className="absolute top-[16%] right-[2%] hidden md:block"
        aria-hidden
      >
        <div className="glass flex items-center gap-2.5 rounded-full py-2 pr-4 pl-2 shadow-2xl shadow-ink-950/50">
          <span className="grid size-7 place-items-center rounded-full bg-brand">
            <Bell className="size-3.5 text-white" />
          </span>
          <span className="text-[0.72rem] font-medium text-white">Registrations open</span>
          <span className="size-1.5 rounded-full bg-volt-400 shadow-[0_0_10px_#7df9ff]" />
        </div>
      </motion.div>
    </div>
  )
}
