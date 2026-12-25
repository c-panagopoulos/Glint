import { emailRow, listScreen } from "@gmail-reader/glasses/screen"
import { createDemoInbox } from "@gmail-reader/shared/demo"
import { useState } from "react"

import { GlassesScreen } from "@/components/glasses-screen"

/** A still picture of the app. */
export function GlassesPreview() {
  const [screen] = useState(createPreview)
  return (
    <div className="bg-[#03180d]/60 shadow-[0_0_60px_30px_rgb(3_24_13/0.6)]">
      <GlassesScreen screen={screen} />
    </div>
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
