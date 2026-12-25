import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from "motion/react"
import { useEffect, useRef, type PointerEvent } from "react"

import { useStill } from "@/hooks/use-still"
import { ramp, useFade } from "@/lib/timeline"

const HEIGHT = 320
const LINE_X = 50 // from the left side of the area that reacts to the mouse, which is WIDTH wide
const WIDTH = 64
const REACH = 150 // how near the mouse must be, in pixels
const BEND = 26 // how far the line bends
const POINTS = Array.from({ length: 41 }, (_, index) => (index / 40) * HEIGHT)

interface ProgressLineProps {
  /** Scroll progress of the whole page, from 0 to 1. */
  progress: MotionValue<number>
  /** Scroll progress of the opening. The line appears at the end of it. */
  opening: MotionValue<number>
}

/**
 * Fills as you scroll, so visitors know how much of the story is left. It bends towards the
 * mouse like a string. A click or a drag scrolls the page, because the scrollbar is hidden.
 */
export function ProgressLine({ progress, opening }: ProgressLineProps) {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const still = useStill()
  const appear = useFade(opening, (p) => (still ? 1 : ramp(p, 0.66, 0.8)))

  const near = useMotionValue(0) // 0: the mouse is far away, 1: it is on the line
  const mouseY = useMotionValue(HEIGHT / 2)
  const pull = useSpring(near, { stiffness: 320, damping: 14 }) // little damping, so it swings back
  const top = useSpring(mouseY, { stiffness: 500, damping: 40 })
  const path = useTransform(() => bentLine(reduced ? 0 : pull.get(), top.get()))
  const strokeWidth = useTransform(pull, (value) => 3 + 2 * Math.max(0, value))
  const filled = useTransform(progress, (value) => `${value} 2`)

  useEffect(() => {
    function onMove(event: globalThis.PointerEvent) {
      const box = ref.current?.getBoundingClientRect()
      if (!box || event.pointerType !== "mouse") return
      const y = event.clientY - box.top
      const outside = Math.max(0, -y, y - HEIGHT)
      const distance = Math.hypot(event.clientX - box.left - LINE_X, outside)
      near.set(1 - ramp(distance, 0, REACH))
      mouseY.set(Math.min(HEIGHT, Math.max(0, y)))
    }
    const onLeave = () => near.set(0)
    window.addEventListener("pointermove", onMove)
    document.documentElement.addEventListener("pointerleave", onLeave)
    return () => {
      window.removeEventListener("pointermove", onMove)
      document.documentElement.removeEventListener("pointerleave", onLeave)
    }
  }, [near, mouseY])

  function scrollToPointer(event: PointerEvent<HTMLDivElement>) {
    if (event.buttons !== 1) return
    if (event.type === "pointerdown") event.currentTarget.setPointerCapture(event.pointerId)
    const y = event.clientY - event.currentTarget.getBoundingClientRect().top
    const length = document.documentElement.scrollHeight - window.innerHeight
    window.scrollTo(0, ramp(y, 0, HEIGHT) * length)
  }

  return (
    <motion.div
      ref={ref}
      id="progress-line"
      aria-hidden="true"
      onPointerDown={scrollToPointer}
      onPointerMove={scrollToPointer}
      style={{ ...appear, width: WIDTH, height: HEIGHT }}
      className="fixed top-1/2 right-0 z-10 -mt-40 cursor-pointer select-none pointer-coarse:pointer-events-none"
    >
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="size-full overflow-visible fill-none stroke-voice">
        <motion.path d={path} strokeWidth={3} strokeLinecap="round" opacity={0.25} />
        <motion.path d={path} style={{ strokeWidth }} pathLength={1} strokeDasharray={filled} />
      </svg>
    </motion.div>
  )
}

/** A vertical line with a soft bend towards the left at `y`. The ends stay where they are. */
function bentLine(pull: number, y: number) {
  const points = POINTS.map((point) => {
    const ends = Math.sin((point / HEIGHT) * Math.PI) ** 0.5
    const bend = BEND * pull * ends * Math.exp(-(((point - y) / 60) ** 2))
    return `${(LINE_X - bend).toFixed(2)} ${point}`
  })
  return `M${points.join("L")}`
}
