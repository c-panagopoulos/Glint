import { motion, type MotionValue } from "motion/react"

interface ProgressLineProps {
  /** Scroll progress of the whole page, from 0 to 1. */
  progress: MotionValue<number>
  color: MotionValue<string>
}

/** Fills as you scroll, so visitors know how much of the story is left. */
export function ProgressLine({ progress, color }: ProgressLineProps) {
  return (
    <motion.div
      id="progress-line"
      aria-hidden="true"
      style={{ color }}
      className="pointer-events-none fixed top-[28vh] right-[max(12px,2vw)] z-10 h-[44vh] w-[3px] rounded-full bg-current/25 transition-colors duration-500"
    >
      <motion.div style={{ scaleY: progress }} className="size-full origin-top rounded-full bg-current" />
    </motion.div>
  )
}
