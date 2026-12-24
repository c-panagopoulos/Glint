import { useTransform, type MotionValue } from "motion/react"

/** 0 before `from`, 1 after `to`, a straight line between them. */
export function ramp(progress: number, from: number, to: number) {
  return Math.min(1, Math.max(0, (progress - from) / (to - from)))
}

export function ease(value: number) {
  return value * value * (3 - 2 * value)
}

/**
 * Style for text that comes into focus and goes out of focus again.
 * `opacity` maps scroll progress (0 to 1) to visibility (0 to 1).
 */
export function useFocus(
  progress: MotionValue<number>,
  opacity: (progress: number) => number
) {
  const shown = useTransform(progress, opacity)
  return {
    opacity: shown,
    filter: useTransform(shown, (value) => `blur(${((1 - value) * 9).toFixed(1)}px)`),
    // Hidden text must not be selectable or cover what is below it.
    visibility: useTransform(shown, (value) => (value > 0.004 ? "visible" : "hidden")),
  }
}
