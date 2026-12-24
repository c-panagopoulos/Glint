import { motion, useReducedMotion, useScroll } from "motion/react"
import { useRef } from "react"

import { ramp, useFocus } from "@/lib/timeline"

const TITLE = "Why I built it"
const CHECKING = "I kept opening Gmail to make sure I had not missed something important."
const FORGETTING = "And when I did see it, I often forgot it later."
const NOW = "Now the important emails come to me, and what I have to do stays on a list."

/** The personal reason, between the problem and how it works. */
export function SceneWhy() {
  return useReducedMotion() ? <StillWhy /> : <MovingWhy />
}

function MovingWhy() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress: progress } = useScroll({ target: ref, offset: ["start start", "end end"] })
  const title = useFocus(progress, (p) => 1 - ramp(p, 0.62, 0.68))
  const checking = useFocus(progress, (p) => 1 - ramp(p, 0.27, 0.33))
  const forgetting = useFocus(progress, (p) => Math.min(ramp(p, 0.35, 0.42), 1 - ramp(p, 0.62, 0.68)))
  const now = useFocus(progress, (p) => ramp(p, 0.72, 0.8))

  return (
    <section ref={ref} className="relative h-[460vh]">
      <div className="sticky top-0 h-svh overflow-hidden">
        <motion.h2 style={title} className="absolute inset-x-[8vw] top-[16vh] text-note text-lens-low">
          {TITLE}
        </motion.h2>
        <motion.div style={checking} className="pane absolute inset-0">
          <Statement text={CHECKING} />
        </motion.div>
        <motion.div style={forgetting} className="pane absolute inset-0">
          <Statement text={FORGETTING} />
        </motion.div>
        <motion.div style={now} className="pane absolute inset-0">
          <Statement text={NOW} />
        </motion.div>
      </div>
    </section>
  )
}

function Statement({ text }: { text: string }) {
  return <p className="max-w-[17em] text-large font-light text-balance">{text}</p>
}

function StillWhy() {
  return (
    <section className="pane gap-[5.5vh]">
      <h2 className="text-note text-lens-low">{TITLE}</h2>
      <Statement text={CHECKING} />
      <Statement text={FORGETTING} />
      <Statement text={NOW} />
    </section>
  )
}
