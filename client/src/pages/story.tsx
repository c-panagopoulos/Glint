import { motion, useReducedMotion, useScroll, useTransform } from "motion/react"
import { useRef } from "react"

import { DisplayContent } from "@/components/display-content"
import { GlassesDisplay } from "@/components/glasses-display"
import { SceneFlood } from "@/components/scene-flood"
import { SceneHow } from "@/components/scene-how"
import { SceneWelcome } from "@/components/scene-welcome"
import { World } from "@/components/world"

const GITHUB_URL = "https://github.com/c-panagopoulos/GmailReader"

export function Story() {
  const welcome = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: welcome, offset: ["start start", "end end"] })
  const reduced = useReducedMotion()
  // White before the glasses are on, like all text without them.
  const linkColor = useTransform(scrollYProgress, (p) => (p < 0.3 && !reduced ? "#eef2ef" : "#7dffa8"))

  return (
    <>
      <World opening={reduced ? undefined : scrollYProgress} />
      <motion.a
        href="#demo"
        style={{ color: linkColor }}
        className="fixed top-[max(14px,2.6vh,env(safe-area-inset-top))] right-[6vw] z-10 flex min-h-11 items-center text-lg transition-colors duration-500"
      >
        Skip to the demo
      </motion.a>
      <main>
        <SceneWelcome ref={welcome} progress={scrollYProgress} />
        <SceneFlood />
        <SceneHow />

        <section id="demo" tabIndex={-1} className="pane outline-none">
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,576px)] lg:gap-[6vw]">
            <div>
              <h2 className="text-giant font-light">Try it.</h2>
              <p className="mt-5.5 max-w-[19em] text-note text-pretty">
                This is what I see. The real display has 576&nbsp;×&nbsp;288&nbsp;pixels.
              </p>
            </div>
            <GlassesDisplay>
              <DisplayContent />
            </GlassesDisplay>
          </div>
        </section>

        <section className="pane">
          <h2 className="text-note text-lens-low">How I built it</h2>
          <p className="max-w-[13.5em] text-giant font-light text-balance">
            React, TypeScript, Express, PostgreSQL and a local LLM.
          </p>
          <p className="mt-[3vh] text-[clamp(1.625rem,2.8vw,2.75rem)] font-light">
            <a href={GITHUB_URL}>See the code on GitHub</a>
          </p>
        </section>
      </main>
    </>
  )
}
