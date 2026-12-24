import { motion, useReducedMotion, type MotionValue } from "motion/react"
import { useRef } from "react"

import { cn } from "@/lib/cn"
import { ramp, useFocus, useSceneProgress } from "@/lib/timeline"

const STEPS = [
  { name: "Gmail", does: "receives everything.", from: -0.1 },
  { name: "A language model on my own server", does: "reads every email, decides what matters and writes a short summary.", from: 0.18 },
  { name: "My glasses", does: "show what is left.", from: 0.38, onLens: true },
]
const PROMISE = "No outside AI company reads the emails."
const SAFETY = "The app can read my Gmail but never change it, and I tested the model against emails that try to trick it."

export function SceneHow() {
  return useReducedMotion() ? <StillHow /> : <MovingHow />
}

function MovingHow() {
  const ref = useRef<HTMLElement>(null)
  const progress = useSceneProgress(ref)
  const steps = useFocus(progress, (p) => 1 - ramp(p, 0.62, 0.7))
  const promise = useFocus(progress, (p) => ramp(p, 0.74, 0.84))

  return (
    <section ref={ref} className="relative h-[360vh]">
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
  /** Green, because this step is what the glasses show. */
  onLens?: boolean
}

function MovingStep({ from, progress, ...step }: StepProps & { from: number; progress: MotionValue<number> }) {
  const style = useFocus(progress, (p) => ramp(p, from, from + 0.1))
  return (
    <motion.div style={style}>
      <Step {...step} />
    </motion.div>
  )
}

function Step({ name, does, onLens }: StepProps) {
  return (
    <>
      <p className={cn("text-large", onLens ? "on-lens font-light" : "statement")}>{name}</p>
      <p className="mt-2 text-note text-quiet">{does}</p>
    </>
  )
}

function Privacy() {
  return (
    <>
      <p className="statement max-w-[13.5em] text-giant">{PROMISE}</p>
      <p className="max-w-[34em] text-note text-quiet text-pretty">{SAFETY}</p>
    </>
  )
}

function StillHow() {
  return (
    <>
      <section className="pane gap-[5.5vh]">
        <h2 className="sr-only">How it works</h2>
        {STEPS.map(({ from: _from, ...step }) => (
          <div key={step.name}>
            <Step {...step} />
          </div>
        ))}
      </section>
      <section className="pane">
        <Privacy />
      </section>
    </>
  )
}
