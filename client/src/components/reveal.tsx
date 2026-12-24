import { motion, useReducedMotion } from "motion/react"
import type { ReactNode } from "react"

interface RevealProps {
  children: ReactNode
  /** In seconds, to let one part come after another. */
  delay?: number
  className?: string
}

/** Rises into place the first time it is on the screen. For the scenes that do not follow the scroll. */
export function Reveal({ children, delay = 0, className }: RevealProps) {
  if (useReducedMotion()) return <div className={className}>{children}</div>
  return (
    <motion.div
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.8, delay, ease: [0.2, 0.7, 0.2, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  )
}
