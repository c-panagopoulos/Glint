import { useScroll, useSpring, useTransform, type MotionValue } from "motion/react"
import type { RefObject } from "react"

/** 0 before `from`, 1 after `to`, a straight line between them. */
export function ramp(progress: number, from: number, to: number) {
  return Math.min(1, Math.max(0, (progress - from) / (to - from)))
}

export function ease(value: number) {
  return value * value * (3 - 2 * value)
}

/** Phones scroll smoothly on their own, and animated blur is too slow for many of them. */
const isTouch = window.matchMedia("(pointer: coarse)").matches

/** Scroll progress of a scene, from 0 to 1. The spring hides the steps of a mouse wheel. */
export function useSceneProgress(scene: RefObject<HTMLElement | null>) {
  const { scrollYProgress } = useScroll({ target: scene, offset: ["start start", "end end"] })
  const smooth = useSpring(scrollYProgress, { stiffness: 260, damping: 38, mass: 0.6 })
  return isTouch ? scrollYProgress : smooth
}

/** Style for something that only fades. Hidden things cannot be selected and do not react to the mouse. */
export function useFade(progress: MotionValue<number>, opacity: (progress: number) => number) {
  const shown = useTransform(progress, opacity)
  const visibility = useTransform(shown, (value) => (value > 0.004 ? "visible" : "hidden"))
  return { opacity: shown, visibility }
}

/** Pixels that text moves while it appears or disappears. Less on a low screen, where it has no space. */
const travel = () => Math.min(44, window.innerHeight * 0.06)

/**
 * Style for text that rises into focus, and later leaves upwards.
 * `opacity` maps scroll progress (0 to 1) to visibility (0 to 1).
 */
export function useFocus(
  progress: MotionValue<number>,
  opacity: (progress: number) => number
) {
  const { opacity: shown, visibility } = useFade(progress, opacity)
  const y = useTransform(progress, (p) => {
    const leaving = opacity(p + 0.002) < opacity(p)
    return (1 - ease(opacity(p))) * (leaving ? -travel() : travel())
  })
  const filter = useTransform(shown, (value) => (value < 1 ? `blur(${((1 - value) * 9).toFixed(1)}px)` : "none"))

  return { opacity: shown, y, visibility, filter: isTouch ? undefined : filter }
}
