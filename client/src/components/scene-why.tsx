import { Reveal } from "@/components/reveal"
import { RisingText } from "@/components/rising-text"

/** The personal reason. It comes after the demo, when visitors know what the app does. */
export function SceneWhy() {
  return (
    <section className="pane">
      <h2 className="text-note text-quiet">
        <RisingText>Why I built it</RisingText>
      </h2>
      <p className="statement max-w-[17em] text-large">
        <RisingText delay={0.15}>
          I kept opening Gmail so I would not miss something important, and then I often forgot it anyway.
        </RisingText>
      </p>
      <Reveal delay={0.7}>
        <p className="max-w-[34em] text-note text-quiet text-pretty">
          Now the important emails come to me, and what I have to do stays on a list.
        </p>
      </Reveal>
    </section>
  )
}
