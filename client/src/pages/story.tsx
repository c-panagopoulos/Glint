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
import { World } from "@/components/world"
import { useStill } from "@/hooks/use-still"
import { cn } from "@/lib/cn"
import { skipTo } from "@/lib/glide"
import { ramp, useFade, useOpening } from "@/lib/timeline"

// The app of the glasses is large and not on the first screens, so the page does not wait for it.
const GlassesDemo = lazy(() => import("@/components/glasses-demo").then((m) => ({ default: m.GlassesDemo })))

const GITHUB_URL = "https://github.com/c-panagopoulos/Glint"
const VIDEO_URL =
  "https://commons.wikimedia.org/wiki/File:Walk_on_an_Autumn_Night_in_Shanghai,_China_4K_HDR.webm"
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
            "hint hint-frame top-(--bar-top) right-[6vw]",
            still ? "absolute" : "fixed"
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
        <div className="flex flex-wrap items-center gap-x-5 sm:gap-x-7">
          <p className="mr-auto py-2 text-note max-sm:w-full">Built by Charalampos Panagopoulos</p>
          {LINKS.map(({ label, href }) => (
            <a key={label} href={href} className="group flex min-h-11 items-center text-note text-voice no-underline">
              <span className="drawn-line">{label}</span>
            </a>
          ))}
        </div>
        {/* The licence of the video asks for this on the site itself, but it can be quiet. */}
        <details className="scroll-mb-8 text-sm" onToggle={(event) => event.currentTarget.scrollIntoView({ block: "nearest" })}>
          <summary className="w-fit cursor-pointer list-none py-1.5 transition-colors hover:text-voice [&::-webkit-details-marker]:hidden">
            Video credit
          </summary>
          <p className="pt-1">
            Part of <a href={VIDEO_URL}>Walk on an Autumn Night in Shanghai</a> by LOVE SHANGHAI,{" "}
            <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>, blurred and slowed down.
          </p>
        </details>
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
