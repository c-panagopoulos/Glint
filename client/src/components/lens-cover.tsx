import { useMotionValueEvent, type MotionValue } from "motion/react"
import { useEffect, useRef } from "react"

import { cutLenses } from "@/lib/lenses"

/**
 * Everything around the lenses: a dark canvas with holes, in front of the video.
 * Its middle is the middle of the text, also when a phone hides the bar of the browser.
 * A CSS mask on the video looks the same, but the browser has to blend the whole screen in every frame.
 */
export function LensCover({ progress }: { progress: MotionValue<number> }) {
  const ref = useRef<HTMLCanvasElement>(null)

  function draw() {
    if (ref.current) cutLenses(ref.current, progress.get())
  }
  useMotionValueEvent(progress, "change", draw)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const observer = new ResizeObserver(() => {
      const density = Math.min(window.devicePixelRatio, 2)
      canvas.width = canvas.clientWidth * density
      canvas.height = canvas.clientHeight * density
      cutLenses(canvas, progress.get())
    })
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [progress])

  return <canvas ref={ref} className="absolute inset-x-0 bottom-0 h-(--cover) w-full" />
}
