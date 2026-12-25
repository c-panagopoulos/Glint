import type { GlassesApp } from "@gmail-reader/glasses/app"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { useEffect, useLayoutEffect, useState, type RefObject } from "react"

export interface GuideStep {
  title: string
  text: string
  /** What the step points at: an area of the display, or a button of the bar above it. */
  target: string
  /** What the button says. It does the same as a click on the target. */
  button: string
  action?: (app: GlassesApp) => void
}

export const GUIDE: GuideStep[] = [
  {
    title: "Only what matters",
    text: "Dozens of emails came in. These are the few that I need to see. Click the first one.",
    target: "row0",
    button: "Open the email",
    action: (app) => app.openRow(0),
  },
  {
    title: "A short summary",
    text: "The model wrote it, so I do not need to read the whole email.",
    target: "summary",
    button: "Next",
  },
  {
    title: "A recommended to-do",
    text: "The model also suggests what to do about the email.",
    target: "todo",
    button: "Add it to my list",
    action: (app) => app.tap(),
  },
  {
    title: "Added",
    text: "It is on my list now. Let's go back to the emails.",
    target: "Back",
    button: "Go back",
    action: (app) => app.doubleTap(),
  },
  {
    title: "Two lists",
    text: "Emails are in the first one. What I have to do is in the second.",
    target: "To do",
    button: "Open the to-do list",
    action: (app) => app.openTab("todo"),
  },
  {
    title: "Nothing gets forgotten",
    text: "The to-do stays here until I mark it as done.",
    target: "row0",
    button: "Try it myself",
  },
]

interface GuidePanelProps {
  /** The number of the step. It is GUIDE.length after the last one. */
  index: number
  onNext: () => void
  onSkip: () => void
  onRestart: () => void
}

/** The words of the guide. They stay in one place, so the button is always where it was. */
export function GuidePanel({ index, onNext, onSkip, onRestart }: GuidePanelProps) {
  const step = GUIDE[index]
  const reduced = useReducedMotion()
  const slide = reduced ? 0 : 14

  return (
    <div className="mx-auto w-full max-w-sm text-left lg:mx-0 lg:w-72 lg:shrink-0 xl:w-80">
      <div aria-hidden="true" className="flex gap-1.5">
        {GUIDE.map(({ title }, position) => (
          <span key={title} className="h-0.5 flex-1 overflow-hidden rounded-full bg-voice/20">
            <motion.span
              initial={false}
              animate={{ scaleX: position <= index ? 1 : 0 }}
              transition={{ duration: reduced ? 0 : 0.45, ease: "easeOut" }}
              className="block size-full origin-left bg-voice"
            />
          </span>
        ))}
      </div>

      <div aria-live="polite" className="mt-5 min-h-36">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={index}
            initial={{ opacity: 0, x: slide }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -slide }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            <h3 className="text-[1.625rem] leading-tight font-medium tracking-tight">{step?.title ?? "Your turn"}</h3>
            <p className="mt-2.5 text-base leading-normal text-quiet text-pretty">
              {step?.text ?? "Click anything on the display. On my glasses I do the same with swipes and taps."}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      <p className="flex items-center gap-7 text-lg">
        {step ? (
          <>
            <button type="button" onClick={onNext} className="group min-h-11">
              <span className="drawn-line">{step.button}</span>
            </button>
            {index < GUIDE.length - 1 && (
              <button type="button" onClick={onSkip} className="min-h-11 text-quiet transition-colors hover:text-voice">
                Skip
              </button>
            )}
          </>
        ) : (
          // The second half of a double click on "Try it myself" must not start the guide again.
          <button type="button" onClick={(event) => event.detail < 2 && onRestart()} className="group min-h-11 text-quiet transition-colors hover:text-voice">
            <span className="drawn-line">Show the guide again</span>
          </button>
        )}
      </p>
    </div>
  )
}

interface Box {
  x: number
  y: number
  width: number
  height: number
}

interface GuideFrameProps {
  /** The element that contains every target. It must have a position. */
  container: RefObject<HTMLElement | null>
  /** undefined when nothing is pointed at. */
  step?: GuideStep
  /** Something that changes when the targets may have moved. */
  layout: unknown
}

/** One frame that travels from target to target, so the eye can follow it. */
export function GuideFrame({ container, step, layout }: GuideFrameProps) {
  const [box, setBox] = useState<Box>()
  const reduced = useReducedMotion()
  const target = step?.target

  useLayoutEffect(() => {
    if (container.current && target) setBox((old) => boxOf(container.current!, target) ?? old)
  }, [container, target, layout])

  useEffect(() => {
    if (!container.current || !target) return
    const observer = new ResizeObserver(() => {
      if (container.current) setBox((old) => boxOf(container.current!, target) ?? old)
    })
    observer.observe(container.current)
    return () => observer.disconnect()
  }, [container, target])

  return (
    <AnimatePresence>
      {step && box && (
        <motion.div
          aria-hidden="true"
          // It starts around the whole display and closes in on the first target.
          initial={{ opacity: 0, ...(container.current && boxOf(container.current, "display")) }}
          animate={{ opacity: 1, ...box }}
          exit={{ opacity: 0 }}
          transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 170, damping: 24, opacity: { duration: 0.4 } }}
          className="pointer-events-none absolute top-0 left-0 rounded-lg border-2 border-focus"
        >
          {step.action && <span key={target} className="absolute -inset-0.5 rounded-lg beckon" />}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function boxOf(container: HTMLElement, name: string): Box | undefined {
  const target = container.querySelector(`[data-target="${name}"]`)?.getBoundingClientRect()
  if (!target) return undefined
  const { left, top } = container.getBoundingClientRect()
  return { x: target.left - left, y: target.top - top, width: target.width, height: target.height }
}
