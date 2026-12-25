import { animate } from "motion/react"

import { holdOpening } from "@/lib/timeline"

/** Scrolls the page smoothly to a position. Any input of the visitor stops it. */
export function glideTo(top: number, seconds: number) {
  const input = new AbortController()
  const stop = () => {
    scroll.stop()
    input.abort()
  }
  const scroll = animate(window.scrollY, top, {
    duration: seconds,
    ease: "easeInOut",
    onUpdate: (y) => window.scrollTo(0, y),
    onComplete: () => input.abort(),
  })
  for (const event of ["wheel", "touchstart", "pointerdown", "keydown"]) {
    window.addEventListener(event, stop, { passive: true, signal: input.signal })
  }
}

/** Goes to a position far away without the scenes between: the page fades out, and comes back just above it. */
export async function skipTo(top: number) {
  const page = document.getElementById("root")
  if (!page) return
  await animate(page, { opacity: 0 }, { duration: 0.35 })
  holdOpening(undefined)
  window.scrollTo(0, top - window.innerHeight * 0.2)
  glideTo(top, 1.1)
  animate(page, { opacity: 1 }, { duration: 0.8, delay: 0.25 })
}
