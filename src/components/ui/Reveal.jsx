import { motion } from 'framer-motion'

const ease = [0.16, 1, 0.3, 1]

/** Fade-and-rise on first scroll into view. */
export function Reveal({ children, delay = 0, y = 24, className, as = 'div', ...props }) {
  const Cmp = motion[as] ?? motion.div
  return (
    <Cmp
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.8, delay, ease }}
      {...props}
    >
      {children}
    </Cmp>
  )
}

/** Parent/child stagger helpers. */
export const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } },
}

export const rise = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease } },
}
