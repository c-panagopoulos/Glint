import { motion, useReducedMotion, useScroll, type MotionValue } from "motion/react"
import { useRef } from "react"

import { ramp, useFocus } from "@/lib/timeline"

const STEPS = [
  { name: "Gmail", does: "receives everything.", from: -0.1 },
  { name: "A language model on my own server", does: "reads every email, decides what matters and writes a short summary.", from: 0.18 },
  { name: "My glasses", does: "show what is left.", from: 0.38 },
]
const PROMISE = "No outside AI company reads the emails."
const SAFETY = "The app can read my Gmail but never change it, and I tested the model against emails that try to trick it."

export function SceneHow() {
  return useReducedMotion() ? <StillHow /> : <MovingHow />
}

function MovingHow() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress: progress } = useScroll({ target: ref, offset: ["start start", "end end"] })
  const steps = useFocus(progress, (p) => 1 - ramp(p, 0.62, 0.7))
  const promise = useFocus(progress, (p) => ramp(p, 0.74, 0.84))

  return (
    <section ref={ref} className="relative h-[420vh]">
      <div className="sticky top-0 h-svh overflow-hidden">
        <motion.div style={steps} className="pane absolute inset-0 gap-[5.5vh]">
          <h2 className="sr-only">How it works</h2>
          {STEPS.map((step) => (
            <MovingStep key={step.name} {...step} progress={progress} />
          ))}
        </motion.div>
        <motion.div style={promise} className="pane absolute inset-0">
          <Privacy />
        </motion.div>
      </div>
    </section>
  )
}

interface StepProps {
  name: string
  does: string
}

function MovingStep({ from, progress, ...step }: StepProps & { from: number; progress: MotionValue<number> }) {
  const { opacity, filter } = useFocus(progress, (p) => ramp(p, from, from + 0.1))
  return (
    <motion.div style={{ opacity, filter }}>
      <Step {...step} />
    </motion.div>
  )
}

function Step({ name, does }: StepProps) {
  return (
    <>
      <p className="text-large font-light text-balance">{name}</p>
      <p className="mt-2 text-note text-lens-low">{does}</p>
    </>
  )
}

function Privacy() {
  return (
    <>
      <p className="max-w-[13.5em] text-giant font-light text-balance">{PROMISE}</p>
      <p className="max-w-[34em] text-note text-pretty">{SAFETY}</p>
    </>
  )
}

function StillHow() {
  return (
    <>
      <section className="pane gap-[5.5vh]">
        <h2 className="sr-only">How it works</h2>
        {STEPS.map(({ name, does }) => (
          <div key={name}>
            <Step name={name} does={does} />
          </div>
        ))}
      </section>
      <section className="pane">
        <Privacy />
      </section>
    </>
  )
}
