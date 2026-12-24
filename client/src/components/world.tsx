import { motion, useReducedMotion, useTransform, type MotionValue } from "motion/react"

import { cn } from "@/lib/cn"
import { TURN_ROOM, useHeadTurn } from "@/lib/head-turn"
import { lensMask, merged } from "@/lib/lenses"
import { ease, ramp } from "@/lib/timeline"

interface WorldProps {
  /** Scroll progress of the opening. Leave it out to show the whole view. */
  opening?: MotionValue<number>
  /** Darker and softer, for pages with more text. */
  calm?: boolean
}

/**
 * The real world behind the display. To use your own video, replace
 * public/scene.mp4 and public/scene.webp (one frame of it).
 * The current footage is "Times Square during a rainy night" from Mixkit (Stock Video Free License).
 * The dark layer keeps green text readable, whatever the video shows.
 */
export function World({ opening, calm = false }: WorldProps) {
  return (
    <div aria-hidden="true" className="fixed inset-0 -z-10 bg-night">
      {opening ? (
        <ThroughGlasses progress={opening} />
      ) : (
        <>
          <Footage calm={calm} />
          <div className={cn("absolute inset-0", calm ? "bg-night/74" : "bg-night/54")} />
        </>
      )}
    </div>
  )
}

/** The world through round glasses, which open to the full screen. */
function ThroughGlasses({ progress }: { progress: MotionValue<number> }) {
  const mask = useTransform(progress, lensMask)
  const scale = useTransform(progress, (p) => 1.3 - 0.3 * ease(merged(p)))
  const shade = useTransform(progress, (p) => 0.3 + 0.24 * merged(p))
  const turn = useHeadTurn()
  const edge = useTransform(progress, (p) => ramp(merged(p), 0.7, 1))

  return (
    <>
      <motion.div style={{ mask }} className="absolute inset-0 overflow-hidden">
        <motion.div style={{ scale }} className="absolute inset-0">
          {/* x is in percent of this layer, which is a little wider than the screen. */}
          <motion.div style={{ x: turn, left: `-${TURN_ROOM}`, right: `-${TURN_ROOM}` }} className="absolute inset-y-0">
            <Footage />
          </motion.div>
        </motion.div>
        <motion.div style={{ opacity: shade }} className="absolute inset-0 bg-night" />
      </motion.div>
      {/* After the opening: the frame is too close to the eye to be sharp. */}
      <motion.div
        style={{ opacity: edge }}
        className="absolute -inset-x-[5vmin] -inset-y-[7vmin] rounded-[26vmin] border-[9vmin] border-[#020403] blur-[3.2vmin]"
      />
    </>
  )
}

function Footage({ calm = false }: { calm?: boolean }) {
  const reduced = useReducedMotion()
  const look = cn("absolute -inset-[3%] size-[106%] max-w-none object-cover", calm && "blur-sm")

  return (
    <div className="absolute inset-0 overflow-hidden">
      {reduced ? (
        <img src="/scene.webp" alt="" className={look} />
      ) : (
        <video
          ref={(video: HTMLVideoElement | null) => {
            if (video && calm) video.playbackRate = 0.6
          }}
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
