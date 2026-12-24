import { emailRow, listScreen } from "@gmail-reader/glasses/screen"
import { createDemoInbox } from "@gmail-reader/shared/demo"
import { useState } from "react"

import { GlassesScreen } from "@/components/glasses-screen"

/** Says what the app is before the story explains why it exists. */
export function SceneWhat() {
  const [screen] = useState(createPreview)

  return (
    <section className="pane">
      <div className="grid items-center gap-x-[5vw] gap-y-10 lg:grid-cols-2">
        <div className="grid gap-6">
          <h2 className="text-large font-light text-balance">GmailReader is an app for smart glasses.</h2>
          <p className="max-w-[30em] text-note text-pretty">
            A language model on my own server reads my Gmail and picks the few emails that matter. I see
            them in front of me, with a short summary and a recommended to-do.
          </p>
        </div>
        <GlassesScreen screen={screen} />
      </div>
    </section>
  )
}

/** The first screen of the app, with invented emails. */
function createPreview() {
  const now = Date.now()
  const { emails, todos } = createDemoInbox()
  const important = emails.filter((email) => email.classification.priority !== "low")
  return listScreen(
    { open: "mail", selected: false, mail: `Mail 1/${important.length}`, todo: `To do ${todos.length}`, problem: "" },
    important.map((email, index) => emailRow(email, index === 0, now)),
    0,
    now
  )
}
