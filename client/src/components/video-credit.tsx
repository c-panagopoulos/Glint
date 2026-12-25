import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { useState } from "react"

const VIDEO_URL =
  "https://commons.wikimedia.org/wiki/File:Walk_on_an_Autumn_Night_in_Shanghai,_China_4K_HDR.webm"

/** The licence of the video asks for this on the site itself, but it can be quiet. */
export function VideoCredit() {
  const [open, setOpen] = useState(false)
  const reduced = useReducedMotion()

  return (
    <div className="text-sm">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="py-1.5 transition-colors hover:text-voice"
      >
        Video credit
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.3, ease: [0.2, 0.7, 0.2, 1] }}
            // It is the last thing on the page, so the page follows it down.
            onUpdate={() => window.scrollTo(0, document.documentElement.scrollHeight)}
            className="overflow-hidden"
          >
            <p className="pt-1">
              Part of <a href={VIDEO_URL}>Walk on an Autumn Night in Shanghai</a> by LOVE SHANGHAI,{" "}
              <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>, blurred and slowed down.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
