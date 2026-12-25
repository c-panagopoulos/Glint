import { motion, useTransform, type MotionValue } from "motion/react"
import { useRef } from "react"

import { NOISE, type NoiseEmail } from "@/data/noise"
import { useStill } from "@/hooks/use-still"
import { ease, ramp, useFocus, useSceneProgress } from "@/lib/timeline"

const REMAINING = [
  // `start` is where the email hides in the flood, relative to its final place.
  { subject: "An API key expires in 3 days.", sender: "Example Cloud", start: { from: 0.06, x: 9, y: 22, scale: 0.36 } },
  { subject: "Can you join the interview tomorrow?", sender: "Maria, Example Studio", start: { from: 0.24, x: 40, y: 22, scale: 0.3 } },
]

/** The problem and the solution: one long scene, so the two emails never leave the screen. */
export function SceneFlood() {
  return useStill() ? <StillFlood /> : <MovingFlood />
}

function MovingFlood() {
  const ref = useRef<HTMLElement>(null)
  const progress = useSceneProgress(ref)

  const dozens = useFocus(progress, (p) => 1 - ramp(p, 0.1, 0.15))
  const lost = useFocus(progress, (p) => Math.min(ramp(p, 0.4, 0.44), 1 - ramp(p, 0.62, 0.67)))
  const remain = useFocus(progress, (p) => ramp(p, 0.78, 0.84))

  return (
    <section ref={ref} className="relative h-[380vh]">
      {/* The words below are hidden until the scroll reaches them, so screen readers get this. */}
      <div className="sr-only">
        <h2>Dozens of emails, every day.</h2>
        <p>One said that an API key expires in 3 days. Did you see it?</p>
        <p>The noise fades. Two emails remain:</p>
        <ul>
          {REMAINING.map(({ subject, sender }) => (
            <li key={subject}>
              {sender}: {subject}
            </li>
          ))}
        </ul>
      </div>
      <div aria-hidden="true" className="sticky top-0 h-svh overflow-hidden">
        <div className="absolute inset-0 mask-t-from-[calc(100%-130px)] mask-t-to-[calc(100%-64px)]">
          {FLOOD.map((email) => (
            <Noise key={email.subject} email={email} progress={progress} />
          ))}
        </div>

        <motion.div style={dozens} className="pane absolute inset-0">
          <p className="statement max-w-[13.5em] text-giant">Dozens of emails, every day.</p>
        </motion.div>

        <motion.div style={lost} className="pane absolute inset-0">
          <p className="statement max-w-[12em] text-giant">One said that an API key expires in 3 days.</p>
          <p className="statement text-large text-quiet">Did you see it?</p>
        </motion.div>

        <div className="pane pointer-events-none absolute inset-0 gap-[5.5vh]">
          <motion.p style={remain} className="text-note text-quiet">
            The noise fades. Two emails remain.
          </motion.p>
          {REMAINING.map((email) => (
            <Remaining key={email.subject} {...email} progress={progress} senderStyle={remain} />
          ))}
        </div>
      </div>
    </section>
  )
}

/** A small screen is full with fewer emails, and a phone draws them faster. */
const FLOOD = window.innerWidth < 640 ? NOISE.filter((_, index) => index % 5 < 3) : NOISE

/** While text is on top of the flood, the flood is almost dark. */
const DIM = 0.92

function Noise({ email, progress }: { email: NoiseEmail; progress: MotionValue<number> }) {
  const { subject, near, left, top, from } = email
  const opacity = useTransform(progress, (p) => {
    const quiet = 1 - DIM * ramp(p, 0.37, 0.42)
    const gone = 1 - ramp(p, 0.64, 0.73)
    return ramp(p, from, from + 0.05) * (0.42 + 0.5 * near) * quiet * gone
  })
  // Always below 1: the browser draws the text once at its full size, and then only moves it.
  const largest = 1 + near * 0.34
  const scale = useTransform(progress, (p) => {
    const arrived = 0.72 + 0.28 * ease(ramp(p, from, from + 0.05))
    return (arrived + near * 0.34 * p) / largest
  })

  return (
    <motion.span
      style={{ opacity, scale, left: `${left}%`, top: `${top}%`, fontSize: (15 + near * near * 34) * largest }}
      className="absolute origin-left whitespace-nowrap text-quiet text-shadow-none will-change-[transform,opacity]"
    >
      {subject}
    </motion.span>
  )
}

interface RemainingProps {
  subject: string
  sender: string
  start: { from: number; x: number; y: number; scale: number }
  progress: MotionValue<number>
  senderStyle: ReturnType<typeof useFocus>
}

function Remaining({ subject, sender, start, progress, senderStyle }: RemainingProps) {
  const away = (p: number) => 1 - ease(ramp(p, 0.68, 0.8))
  const opacity = useTransform(progress, (p) => {
    const dim = DIM * ramp(p, 0.37, 0.42) * (1 - ramp(p, 0.65, 0.72))
    return ramp(p, start.from, start.from + 0.03) * (1 - dim)
  })
  const x = useTransform(progress, (p) => `${start.x * away(p)}vw`)
  const y = useTransform(progress, (p) => `${start.y * away(p)}vh`)
  const scale = useTransform(progress, (p) => 1 - (1 - start.scale) * away(p))
  // Grey like the noise, so it is easy to miss. It turns green when the glasses pick it.
  const color = useTransform(progress, (p) => {
    const picked = ramp(p, 0.66, 0.76) * 100
    return `color-mix(in srgb, var(--color-lens) ${picked.toFixed(1)}%, var(--color-quiet))`
  })

  return (
    <motion.div style={{ opacity, x, y, scale }} className="origin-top-left will-change-[transform,opacity]">
      <motion.p style={{ color }} className="max-w-[15em] text-large font-light text-balance">
        {subject}
      </motion.p>
      <motion.p style={senderStyle} className="mt-2.5 text-note text-quiet">
        {sender}
      </motion.p>
    </motion.div>
  )
}

/** Reduced motion: the same ideas, one still screen each. */
function StillFlood() {
  return (
    <>
      <section className="pane">
        <h2 className="statement max-w-[13.5em] text-giant">Dozens of emails, every day.</h2>
        <p aria-hidden="true" className="max-w-[60em] text-note text-quiet">
          {NOISE.slice(0, 18).map(({ subject }) => (
            <span key={subject} className="mr-8 inline-block">
              {subject}
            </span>
          ))}
        </p>
      </section>
      <section className="pane">
        <h2 className="statement max-w-[12em] text-giant">One said that an API key expires in 3 days.</h2>
        <p className="statement text-large text-quiet">Did you see it?</p>
      </section>
      <section className="pane gap-[5.5vh]">
        <h2 className="text-note text-quiet">The noise fades. Two emails remain.</h2>
        {REMAINING.map(({ subject, sender }) => (
          <div key={subject}>
            <p className="on-lens max-w-[15em] text-large font-light text-balance">{subject}</p>
            <p className="mt-2.5 text-note text-quiet">{sender}</p>
          </div>
        ))}
      </section>
    </>
  )
}
