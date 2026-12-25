import { motion, useReducedMotion, useTransform, type MotionValue } from "motion/react"
import { useEffect, useRef } from "react"

import { LensCover } from "@/components/lens-cover"
import { cn } from "@/lib/cn"
import { TURN_ROOM, useHeadTurn } from "@/lib/head-turn"
import { merged } from "@/lib/lenses"
import { ease, ramp } from "@/lib/timeline"

interface WorldProps {
  /** Scroll progress of the opening. Leave it out to show the whole view. */
  opening?: MotionValue<number>
  /** Darker and softer, for pages with more text. */
  calm?: boolean
  /** Stops the video. */
  paused: boolean
}

/**
 * The real world behind the display. To use your own video, replace
 * public/scene.mp4 and public/scene.webp (one frame of it).
 * The current footage needs the credit at the end of the story (CC BY 3.0).
 * The dark layer keeps the text readable, whatever the video shows.
 */
export function World({ opening, calm = false, paused }: WorldProps) {
  return (
    <div aria-hidden="true" className="fixed inset-0 -z-10 bg-night">
      {opening ? (
        <ThroughGlasses progress={opening} paused={paused} />
      ) : (
        <>
          <Footage calm={calm} paused={paused} />
          <div className={cn("absolute inset-0", calm ? "bg-night/74" : "bg-night/68")} />
        </>
      )}
    </div>
  )
}

/** The world through round glasses, which open to the full screen. */
function ThroughGlasses({ progress, paused }: { progress: MotionValue<number>; paused: boolean }) {
  const scale = useTransform(progress, (p) => 1.3 - 0.3 * ease(merged(p)))
  const shade = useTransform(progress, (p) => 0.3 + 0.38 * merged(p))
  const turn = useHeadTurn()
  const edge = useTransform(progress, (p) => ramp(merged(p), 0.7, 1))

  return (
    <>
      <div className="absolute inset-0 overflow-hidden">
        <motion.div style={{ scale }} className="absolute inset-0">
          {/* x is in percent of this layer, which is a little wider than the screen. */}
          <motion.div style={{ x: turn, left: `-${TURN_ROOM}`, right: `-${TURN_ROOM}` }} className="absolute inset-y-0">
            <Footage paused={paused} />
          </motion.div>
        </motion.div>
        <motion.div style={{ opacity: shade }} className="absolute inset-0 bg-night" />
      </div>
      <LensCover progress={progress} />
      {/* After the opening: the frame is too close to the eye to be sharp. */}
      <motion.div
        style={{ opacity: edge }}
        className="absolute -inset-x-[5vmin] -inset-y-[7vmin] rounded-[26vmin] border-[9vmin] border-[#020403] blur-[3.2vmin] will-change-[opacity]"
      />
    </>
  )
}

function Footage({ calm = false, paused }: { calm?: boolean; paused: boolean }) {
  const video = useRef<HTMLVideoElement>(null)
  const reduced = useReducedMotion()
  const look = cn("absolute -inset-[3%] size-[106%] max-w-none object-cover", calm && "blur-sm")

  useEffect(() => {
    if (!video.current) return
    video.current.playbackRate = calm ? 0.6 : 1
    if (paused) video.current.pause()
    else video.current.play().catch(() => {}) // the browser may refuse, and then the picture stays
  }, [calm, paused, reduced])

  return (
    <div className="absolute inset-0 overflow-hidden">
      {reduced ? (
        <img src="/scene.webp" alt="" className={look} />
      ) : (
        <video
          ref={video}
          src="/scene.mp4"
          poster="/scene.webp"
          autoPlay
          muted
          loop
          playsInline
          className={look}
        />
      )}
    </div>
  )
}
