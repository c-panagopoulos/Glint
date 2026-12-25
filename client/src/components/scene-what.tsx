import { lazy, Suspense } from "react"

import { Reveal } from "@/components/reveal"
import { RisingText } from "@/components/rising-text"

const GlassesPreview = lazy(() => import("@/components/glasses-preview").then((m) => ({ default: m.GlassesPreview })))

/** Says what the app is before the story explains why it exists. */
export function SceneWhat() {
  return (
    <section className="pane">
      <div className="grid items-center gap-x-[5vw] gap-y-10 lg:grid-cols-2">
        <div className="grid gap-6">
          <h2 className="statement text-large">
            <RisingText shining="Glint">Glint shows me the emails that matter, on my smart glasses.</RisingText>
          </h2>
          <Reveal delay={0.3}>
            <p className="max-w-[30em] text-note text-quiet text-pretty">
              A language model on my own server reads my Gmail and picks them. Each one comes with a short
              summary and a recommended to-do.
            </p>
          </Reveal>
        </div>
        <Reveal delay={0.2} className="aspect-[604/312]">
          <Suspense>
            <GlassesPreview />
          </Suspense>
        </Reveal>
      </div>
    </section>
  )
}
