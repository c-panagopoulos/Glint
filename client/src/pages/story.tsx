import { motion, useReducedMotion, useScroll, useTransform } from "motion/react"
import { useRef } from "react"

import { GlassesDemo } from "@/components/glasses-demo"
import { SceneFlood } from "@/components/scene-flood"
import { SceneHow } from "@/components/scene-how"
import { SceneWelcome } from "@/components/scene-welcome"
import { SceneWhy } from "@/components/scene-why"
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
        <SceneWhy />
        <SceneHow />

        <section id="demo" tabIndex={-1} className="pane items-center text-center outline-none">
          <div>
            <h2 className="text-large font-light">Try it.</h2>
            <p className="mt-2 text-note text-pretty">
              This is what I see: the same app that runs on my glasses, with invented emails.
            </p>
          </div>
          <GlassesDemo />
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
