import { Reveal } from "@/components/reveal"

/** The personal reason. It comes after the demo, when visitors know what the app does. */
export function SceneWhy() {
  return (
    <section className="pane">
      <Reveal className="grid gap-7">
        <h2 className="text-note text-quiet">Why I built it</h2>
        <p className="statement max-w-[17em] text-large">
          I kept opening Gmail so I would not miss something important, and then I often forgot it anyway.
        </p>
      </Reveal>
      <Reveal delay={0.25}>
        <p className="max-w-[34em] text-note text-quiet text-pretty">
          Now the important emails come to me, and what I have to do stays on a list.
        </p>
      </Reveal>
    </section>
  )
}
