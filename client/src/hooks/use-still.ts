import { useReducedMotion } from "motion/react"
import { useSyncExternalStore } from "react"

// In em, so it is also true with a large zoom or a large text size, when a scene no longer fits.
const short = window.matchMedia("(height < 20em)")

function subscribe(onChange: () => void) {
  short.addEventListener("change", onChange)
  return () => short.removeEventListener("change", onChange)
}

/** True when the story must be plain sections that can grow, and not scenes that follow the scroll. */
export function useStill() {
  const isShort = useSyncExternalStore(subscribe, () => short.matches)
  return useReducedMotion() || isShort
}
