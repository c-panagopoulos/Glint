import { motion, useReducedMotion, useTransform, type MotionValue } from "motion/react"
import { Fragment, type RefObject } from "react"

import { lensMask } from "@/lib/lenses"
import { ease, ramp, useFocus } from "@/lib/timeline"

interface SceneWelcomeProps {
  /** The page measures this section, because the lens itself is in World. */
  ref: RefObject<HTMLElement | null>
  progress: MotionValue<number>
}

/** The world through round glasses. Scrolling puts them on, and white text turns green. */
export function SceneWelcome({ ref, progress }: SceneWelcomeProps) {
  const reduced = useReducedMotion()
  const hint = useFocus(progress, (p) => 1 - ramp(p, 0.02, 0.1))
  // Without the blur: this layer is as large as the screen, and blurring it drops frames.
  const { filter: _, ...before } = useFocus(progress, (p) => 1 - ramp(p, 0.54, 0.64))
  const after = useFocus(progress, (p) => ramp(p, 0.64, 0.78))
  const green = useTransform(progress, (p) => ease(ramp(p, 0.03, 0.13)))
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
    <section ref={ref} className="relative h-[340vh]">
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
          {/* The same words in green, visible only through the lenses. The mask is only as high as it must be. */}
          <motion.div style={{ opacity: green, mask }} className="absolute inset-x-0 top-[calc(50%-2em)] h-[4em] text-giant">
            <div className="pane absolute inset-x-0 top-1/2 h-svh -translate-y-1/2 items-center">
              <p className="text-giant font-light text-balance">{GREETING}</p>
            </div>
          </motion.div>
        </motion.div>

        <motion.div style={hint} className="absolute inset-x-0 bottom-[7vh] text-note text-[#eef2ef] text-shadow-none">
          <motion.div {...fadeIn(1.1)} className="grid gap-3 px-[8vw]">
            <p className="text-pretty">{EXPLANATION}</p>
            <p>Scroll to put them on.</p>
          </motion.div>
        </motion.div>

        <div className="pane absolute inset-0 items-center">
          <motion.p aria-hidden="true" style={after} className="text-giant font-light">
            the way I see it.
          </motion.p>
        </div>
      </div>
    </section>
  )
}

const GREETING = "Welcome to the world"
const EXPLANATION = "Glint shows me the emails that matter, on my smart glasses."

function fadeIn(delay: number) {
  return {
    initial: { opacity: 0, filter: "blur(8px)" },
    animate: { opacity: 1, filter: "blur(0px)" },
    transition: { duration: 0.9, delay },
  }
}
