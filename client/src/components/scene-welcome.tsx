import { motion, useReducedMotion, useTransform, type MotionValue } from "motion/react"
import { Fragment, type RefObject } from "react"

import { lensMask } from "@/lib/lenses"
import { ramp, useFocus } from "@/lib/timeline"

interface SceneWelcomeProps {
  /** The page measures this section, because the lens itself is in World. */
  ref: RefObject<HTMLElement | null>
  progress: MotionValue<number>
}

/** The world through round glasses. Scrolling puts them on, and white text turns green. */
export function SceneWelcome({ ref, progress }: SceneWelcomeProps) {
  const reduced = useReducedMotion()
  const hint = useFocus(progress, (p) => 1 - ramp(p, 0.02, 0.1))
  const before = useFocus(progress, (p) => 1 - ramp(p, 0.54, 0.64))
  const after = useFocus(progress, (p) => switchOn(ramp(p, 0.69, 0.8)))
  const explanation = useFocus(progress, (p) => ramp(p, 0.82, 0.89))
  const green = useTransform(progress, (p) => switchOn(ramp(p, 0.03, 0.13)))
  const mask = useTransform(progress, lensMask)

  if (reduced) {
    return (
      <section ref={ref} className="pane items-center text-center">
        <h1 className="max-w-[13.5em] text-giant font-light text-balance">Welcome to the world the way I see it.</h1>
        <p className="max-w-[34em] text-note text-pretty">{EXPLANATION}</p>
      </section>
    )
  }

  return (
    <section ref={ref} className="relative h-[380vh]">
      <h1 className="sr-only">Welcome to the world the way I see it.</h1>
      <div className="sticky top-0 h-svh overflow-hidden text-center">
        <motion.div aria-hidden="true" style={before} className="absolute inset-0">
          <div className="pane absolute inset-0 items-center text-[#eef2ef] text-shadow-none">
            <p className="text-giant font-light text-balance">
              {GREETING.split(" ").map((word, index) => (
                <Fragment key={word}>
                  <motion.span {...fadeIn(0.25 + index * 0.13)} className="inline-block">
                    {word}
                  </motion.span>{" "}
                </Fragment>
              ))}
            </p>
          </div>
          {/* The same words in green, visible only through the lenses. */}
          <motion.div style={{ opacity: green, mask }} className="pane absolute inset-0 items-center">
            <p className="text-giant font-light text-balance">{GREETING}</p>
          </motion.div>
        </motion.div>

        <motion.div style={hint} className="absolute inset-x-0 bottom-[7vh] text-note text-[#eef2ef] text-shadow-none">
          <motion.p {...fadeIn(1.1)}>Scroll to put on my glasses</motion.p>
        </motion.div>

        <div className="pane absolute inset-0 items-center">
          <motion.p aria-hidden="true" style={after} className="text-giant font-light">
            the way I see it.
          </motion.p>
          <motion.p style={explanation} className="max-w-[34em] text-note text-pretty">
            {EXPLANATION}
          </motion.p>
        </div>
      </div>
    </section>
  )
}

const GREETING = "Welcome to the world"
const EXPLANATION = "GmailReader shows me only the emails that matter, on my smart glasses."

/** A display that switches on as you scroll: two short flickers, then steady light. */
function switchOn(progress: number) {
  if (progress <= 0) return 0
  if (progress < 0.18) return 0.75
  if (progress < 0.3) return 0.12
  if (progress < 0.46) return 0.9
  if (progress < 0.56) return 0.4
  return 1
}

function fadeIn(delay: number) {
  return {
    initial: { opacity: 0, filter: "blur(8px)" },
    animate: { opacity: 1, filter: "blur(0px)" },
    transition: { duration: 0.9, delay },
  }
}
