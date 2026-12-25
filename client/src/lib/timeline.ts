import { animate, useMotionValue, useMotionValueEvent, useScroll, useSpring, useTransform, type MotionValue } from "motion/react"
import { useEffect, useRef, type RefObject } from "react"

/** 0 before `from`, 1 after `to`, a straight line between them. */
export function ramp(progress: number, from: number, to: number) {
  return Math.min(1, Math.max(0, (progress - from) / (to - from)))
}

export function ease(value: number) {
  return value * value * (3 - 2 * value)
}

/** Animated blur is too slow for many phones. */
export const isTouch = window.matchMedia("(pointer: coarse)").matches

/** Scroll progress of a scene, from 0 to 1. The spring hides the steps of a mouse wheel, and of a phone that hides its bar. */
export function useSceneProgress(scene: RefObject<HTMLElement | null>) {
  const { scrollYProgress } = useScroll({ target: scene, offset: ["start start", "end end"] })
  return useSpring(scrollYProgress, { stiffness: 260, damping: 38, mass: 0.6 })
}

/**
 * Progress of the opening. A mouse wheel moves it step by step. On a touch screen a swipe only
 * starts it: it plays to the end by itself, and back when the visitor returns to the top.
 */
export function useOpening(scene: RefObject<HTMLElement | null>) {
  const scrolled = useSceneProgress(scene)
  const { scrollY } = useScroll()
  const played = useMotionValue(0)
  const open = useRef(false)

  useEffect(() => {
    if (!isTouch) return
    // Only for a finger. A reload or a screen reader may go to any place of the page.
    const onTouch = () => {
      if (window.scrollY < START && !open.current) holdOpening("ready")
    }
    window.addEventListener("touchstart", onTouch, { passive: true })
    return () => {
      window.removeEventListener("touchstart", onTouch)
      holdOpening(undefined)
    }
  }, [])

  useMotionValueEvent(scrollY, "change", (y) => {
    const now = y >= START
    if (!isTouch || now === open.current) return
    open.current = now
    if (y > (scene.current?.offsetHeight ?? 0)) {
      played.jump(1) // a link or a reload in the middle of the story
      return holdOpening(undefined)
    }
    if (now) holdOpening("playing")
    animate(played, now ? 1 : 0, {
      duration: 1.4,
      ease: [0.3, 0.35, 0.5, 1], // no slow start: it must feel like an answer to the finger
      onComplete: () => holdOpening(undefined),
    })
  })

  return isTouch ? played : scrolled
}

/** Pixels of scrolling that start the opening. */
const START = 3

/** While this is set, index.css does not let a swipe leave the opening. */
export function holdOpening(state: "ready" | "playing" | undefined) {
  if (state) document.documentElement.dataset.opening = state
  else delete document.documentElement.dataset.opening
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
