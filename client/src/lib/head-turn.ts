import { useScroll, useSpring, useTransform } from "motion/react"
import { useEffect, useRef } from "react"

import { ease, ramp } from "@/lib/timeline"

/** Where the head looks in each scene, in percent of the screen. It alternates left and right. */
const HEADINGS = [0, -4.5, 4.5, -4.5, 4.5, -4.5, 3]
/** During a long scene the view keeps moving a little in the same direction. */
const DRIFT = 1.5
/** The footage must be this much wider than the screen, on each side. */
export const TURN_ROOM = "8%"

/**
 * The background moves sideways when the next scene arrives, as if you turn your head.
 * Every `section` directly in `main` is a scene.
 */
export function useHeadTurn() {
  const { scrollY } = useScroll()
  const tops = useRef<number[]>([])

  useEffect(() => {
    const main = document.querySelector("main")
    if (!main) return
    const measure = () => {
      tops.current = [...main.querySelectorAll<HTMLElement>(":scope > section")].map((scene) => scene.offsetTop)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(main)
    return () => observer.disconnect()
  }, [])

  const heading = useTransform(scrollY, (y) => headingAt(y, tops.current, window.innerHeight))
  // The spring gives the head some weight: it starts softly and never stops suddenly.
  const smooth = useSpring(heading, { stiffness: 55, damping: 18 })
  return useTransform(smooth, (value) => `${value.toFixed(3)}%`)
}

function headingAt(y: number, tops: number[], screen: number) {
  const scene = Math.max(0, tops.findLastIndex((top) => top <= y))
  const start = HEADINGS[scene] ?? 0
  const top = tops[scene] ?? 0
  const nextTop = tops[scene + 1]
  if (nextTop === undefined) return start

  // The turn takes one screen of scrolling, while the next scene comes in.
  const turnStart = nextTop - screen
  const end = turnStart > top ? start + Math.sign(start) * DRIFT * ramp(y, top, turnStart) : start
  return end + ((HEADINGS[scene + 1] ?? 0) - end) * ease(ramp(y, turnStart, nextTop))
}
