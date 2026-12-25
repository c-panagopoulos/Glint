import { motion, useMotionValueEvent, useTransform, type MotionValue } from "motion/react"
import { Fragment, useState, type RefObject } from "react"

import { useStill } from "@/hooks/use-still"
import { cn } from "@/lib/cn"
import { glideTo } from "@/lib/glide"
import { lensMask } from "@/lib/lenses"
import { ease, isTouch, ramp, useFocus } from "@/lib/timeline"

interface SceneWelcomeProps {
  /** The page measures the opening with this, because the lens itself is in World. */
  ref: RefObject<HTMLDivElement | null>
  progress: MotionValue<number>
}

/** The world through round glasses. Scrolling puts them on, and white text turns green. */
export function SceneWelcome({ ref, progress }: SceneWelcomeProps) {
  const still = useStill()
  const hint = useFocus(progress, (p) => 1 - ramp(p, 0.02, 0.1))
  // Without the blur: this layer is as large as the screen, and blurring it drops frames.
  const { filter: _, ...before } = useFocus(progress, (p) => 1 - ramp(p, 0.54, 0.64))
  const after = useFocus(progress, (p) => ramp(p, 0.64, 0.78))
  const green = useTransform(progress, (p) => ease(ramp(p, 0.03, 0.13)))
  const mask = useTransform(progress, lensMask)

  if (still) {
    return (
      <section ref={ref} className="pane items-center text-center">
        <h1 className="statement max-w-[13.5em] text-giant">Welcome to the world the way I see it.</h1>
        <p className="max-w-[34em] text-note text-quiet text-pretty">{EXPLANATION}</p>
      </section>
    )
  }

  return (
    <section className="relative h-[340vh] pointer-coarse:h-[250vh]">
      {/* The opening. The section is longer, so the last words stay while the glasses in them light up. */}
      <div ref={ref} className="absolute inset-x-0 top-0 h-[280vh] pointer-coarse:h-[200vh]">
        {/* The two places where a swipe may stop while the opening plays on a touch screen. */}
        <div id="opening-start" className="absolute inset-x-0 top-0 h-svh" />
        <div id="opening-end" className="absolute inset-x-0 bottom-0 h-svh" />
      </div>
      <h1 className="sr-only">Welcome to the world the way I see it.</h1>
      <div className="sticky top-0 h-svh overflow-hidden text-center">
        <motion.div aria-hidden="true" style={before} className="absolute inset-0">
          <div className="pane absolute inset-0 items-center">
            <p className="statement text-giant">
              {GREETING.split(" ").map((word, index) => (
                <Fragment key={word}>
                  <motion.span {...fadeIn(0.1 + index * 0.08)} className="inline-block">
                    {word}
                  </motion.span>{" "}
                </Fragment>
              ))}
            </p>
          </div>
          {/* The same words in green, visible only through the lenses. The mask is only as high as it must be. */}
          <motion.div style={{ opacity: green, mask }} className="absolute inset-x-0 top-[calc(50%-2em)] h-[4em] text-giant">
            <div className="pane absolute inset-x-0 top-1/2 h-svh -translate-y-1/2 items-center">
              <p className="on-lens statement text-giant">{GREETING}</p>
            </div>
          </motion.div>
        </motion.div>

        {/* What it is belongs to the glasses. What to do is apart from it, at the edge of the screen. */}
        <motion.div style={hint} className="absolute inset-x-0 top-[calc(50%+var(--lens)+4vh)] px-[8vw] text-note">
          <motion.p {...fadeIn(0.4)} className="text-pretty">
            {EXPLANATION}
          </motion.p>
        </motion.div>
        <motion.div style={hint} className="absolute inset-x-0 bottom-[5vh] short:bottom-1.5">
          <motion.div {...fadeIn(0.55)}>
            <button
              type="button"
              onClick={() => ref.current && putOn(ref.current)}
              className="hint group"
            >
              <Chevrons />
              Scroll to put on my glasses
              <Chevrons />
            </button>
          </motion.div>
        </motion.div>

        <div className="pane absolute inset-0 items-center pointer-events-none">
          <motion.p aria-hidden="true" style={after} className="on-lens text-giant font-light text-balance">
            the way I <See progress={progress} /> it.
          </motion.p>
        </div>
      </div>
    </section>
  )
}

const GREETING = "Welcome to the world"
const EXPLANATION = "Glint shows me the emails that matter, on my smart glasses."

/** A click on the hint scrolls through the opening. */
function putOn(section: HTMLElement) {
  const end = section.offsetTop + section.offsetHeight - window.innerHeight
  if (isTouch) window.scrollTo({ top: end, behavior: "smooth" }) // the opening plays by itself
  else glideTo(end, 3.5)
}

/**
 * The word "see", where the two round letters become glasses. When the words have appeared, a
 * bridge draws itself between them, and then the glasses light up. It takes its own time, because
 * on a phone the opening ends too soon to notice it.
 */
function See({ progress }: { progress: MotionValue<number> }) {
  const [seen, setSeen] = useState(false)
  useMotionValueEvent(progress, "change", (p) => setSeen(p > 0.78))

  const lens = cn("transition-[color,text-shadow] duration-500", seen && "lit delay-750")
  return (
    <span className="relative inline-block">
      s<span className={lens}>e</span>
      <span className={cn("ml-[0.14em]", lens)}>e</span>
      {/* 100 units are 1em, measured on the letters of Commissioner. */}
      <svg
        viewBox="0 0 100 100"
        className={cn("absolute top-0 left-0 size-[1em] overflow-visible fill-none stroke-current", lens)}
      >
        <path
          d="M86 57Q99.75 40 113.5 57"
          pathLength={1}
          strokeWidth={5.2}
          strokeLinecap="round"
          strokeDasharray="1 2"
          className={cn(
            "transition-[stroke-dashoffset,opacity] [transition-duration:500ms,1ms]",
            seen ? "delay-250 [stroke-dashoffset:0]" : "opacity-0 [stroke-dashoffset:1]"
          )}
        />
      </svg>
    </span>
  )
}

/** Two arrows down. Light passes from the upper to the lower one. */
function Chevrons() {
  return (
    <svg viewBox="0 0 14 16" aria-hidden="true" className="h-4 w-3.5 fill-none stroke-current stroke-[1.5]">
      <path d="M2 2l5 5 5-5" className="chevron" />
      <path d="M2 9l5 5 5-5" className="chevron [--wait:0.22s]" />
    </svg>
  )
}

function fadeIn(delay: number) {
  return {
    initial: { opacity: 0, filter: "blur(8px)" },
    animate: { opacity: 1, filter: "blur(0px)" },
    transition: { duration: 0.7, delay },
  }
}
