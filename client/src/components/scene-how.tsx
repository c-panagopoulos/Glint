import { motion, type MotionValue } from "motion/react"
import { useRef } from "react"

import { useStill } from "@/hooks/use-still"
import { cn } from "@/lib/cn"
import { ramp, useFocus, useSceneProgress } from "@/lib/timeline"

const STEPS = [
  { name: "Gmail", does: "receives everything.", from: -0.1 },
  { name: "A language model on my own server", does: "reads every email, decides what matters and writes a short summary.", from: 0.08 },
  { name: "My glasses", does: "show what is left.", from: 0.2, onLens: true },
]
const PROMISE = "No outside AI company reads the emails."
const SAFETY = "The app can read my Gmail but never change it, and I tested the model against emails that try to trick it."

export function SceneHow() {
  return useStill() ? <StillHow /> : <MovingHow />
}

function MovingHow() {
  const ref = useRef<HTMLElement>(null)
  const progress = useSceneProgress(ref)
  const steps = useFocus(progress, (p) => 1 - ramp(p, 0.56, 0.64))
  const promise = useFocus(progress, (p) => ramp(p, 0.68, 0.78))

  return (
    <section ref={ref} className="relative h-[260vh]">
      {/* The words below are hidden until the scroll reaches them, so screen readers get this. */}
      <div className="sr-only">
        <h2>How it works</h2>
        <ul>
          {STEPS.map(({ name, does }) => (
            <li key={name}>
              {name} {does}
            </li>
          ))}
        </ul>
        <p>
          {PROMISE} {SAFETY}
        </p>
      </div>
      <div aria-hidden="true" className="sticky top-0 h-svh overflow-hidden">
        <motion.div style={steps} className="pane absolute inset-0 gap-[5.5vh]">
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
