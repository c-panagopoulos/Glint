import { motion, useScroll } from "motion/react"
import { lazy, Suspense, useRef, type MouseEvent } from "react"

import { NearMouse } from "@/components/near-mouse"
import { ProgressLine } from "@/components/progress-line"
import { Reveal } from "@/components/reveal"
import { RisingText } from "@/components/rising-text"
import { SceneFlood } from "@/components/scene-flood"
import { SceneHow } from "@/components/scene-how"
import { SceneWhat } from "@/components/scene-what"
import { SceneWelcome } from "@/components/scene-welcome"
import { SceneWhy } from "@/components/scene-why"
import { VideoCredit } from "@/components/video-credit"
import { World } from "@/components/world"
import { useStill } from "@/hooks/use-still"
import { cn } from "@/lib/cn"
import { skipTo } from "@/lib/glide"
import { ramp, useFade, useOpening } from "@/lib/timeline"

// The app of the glasses is large and not on the first screens, so the page does not wait for it.
const GlassesDemo = lazy(() => import("@/components/glasses-demo").then((m) => ({ default: m.GlassesDemo })))

const GITHUB_URL = "https://github.com/c-panagopoulos/Glint"
const LINKS = [
  { label: "Portfolio", href: "https://cpanagopoulos.dev" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/c-panagopoulos/" },
  { label: "GitHub", href: "https://github.com/c-panagopoulos" },
  { label: "Email", href: "mailto:contact@cpanagopoulos.dev" },
]

export function Story() {
  const welcome = useRef<HTMLDivElement>(null)
  const opening = useOpening(welcome)
  const { scrollYProgress: page } = useScroll()
  const still = useStill()
  // Only an offer at the start. Later the visitor is in the story, or already past the demo.
  const skip = useFade(opening, (p) => 1 - ramp(p, 0.5, 0.62))

  return (
    <>
      <World opening={still ? undefined : opening} />
      <header className="relative z-10">
        <motion.a
          href="#demo"
          onClick={still ? undefined : skipToDemo}
          style={still ? undefined : skip}
          className={cn(
            "hint hint-frame text-sm hover:text-voice focus-visible:text-voice top-(--bar-top) right-[6vw]",
            // Fainter than other details, but only here, where the background is dark enough for it.
            still ? "absolute text-quiet" : "fixed text-quiet/65"
          )}
        >
          Skip to the demo
        </motion.a>
      </header>
      <ProgressLine progress={page} opening={opening} />
      <main>
        <SceneWelcome ref={welcome} progress={opening} />
        <SceneWhat />
        <SceneFlood />

        <section id="demo" tabIndex={-1} className="pane outline-none max-lg:items-center max-lg:text-center max-lg:[--pane-bottom:1.5rem] max-lg:[--pane-top:1.5rem]">
          <h2 className="statement text-large">
            <RisingText>Try it.</RisingText>
          </h2>
          <Reveal delay={0.15} className="-mt-5">
            <p className="text-note text-quiet text-pretty">
              This is what I see: the same app that runs on my glasses, with invented emails.
            </p>
          </Reveal>
          <Suspense fallback={<div className="min-h-[70svh]" />}>
            <GlassesDemo />
          </Suspense>
        </section>

        <SceneHow />
        <SceneWhy />

        <section className="pane">
          <h2 className="text-note text-quiet">
            <RisingText>How I built it</RisingText>
          </h2>
          <Reveal delay={0.15}>
            <p className="statement max-w-[13.5em] text-giant">
              <NearMouse>TypeScript, Express, PostgreSQL and a local LLM.</NearMouse>
            </p>
            <p className="mt-5 max-w-[34em] text-note text-quiet text-pretty">
              The app on my glasses uses the Even Realities SDK. This website and my daily page use React.
            </p>
          </Reveal>
          <p className="text-[clamp(1.625rem,2.8vw,2.75rem)] font-light">
            <a href={GITHUB_URL} className="drawn-line">See the code on GitHub</a>
          </p>
        </section>
      </main>
      <footer className="grid gap-2 px-[8vw] pb-8 text-quiet">
        <div className="flex flex-wrap items-center justify-between gap-x-7">
          <p className="py-2 text-note text-voice">
            <span className="text-sm text-quiet">Built by</span> Charalampos Panagopoulos
          </p>
          {/* Always one row: on a phone it is as wide as the text above it. */}
          <div className="flex justify-between gap-x-3 max-sm:w-full max-sm:max-w-sm sm:gap-x-7 sm:text-note">
            {LINKS.map(({ label, href }) => (
              <a key={label} href={href} className="group flex min-h-11 items-center text-voice no-underline">
                <span className="drawn-line">{label}</span>
              </a>
            ))}
          </div>
        </div>
        <VideoCredit />
      </footer>
    </>
  )
}

function skipToDemo(event: MouseEvent) {
  const demo = document.getElementById("demo")
  if (!demo || event.ctrlKey || event.metaKey || event.shiftKey) return // a new tab or window
  event.preventDefault()
  demo.focus({ preventScroll: true }) // as the link does without this function
  void skipTo(demo.offsetTop)
}
