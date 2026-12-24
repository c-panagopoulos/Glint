import { createApp, type GlassesApp } from "@gmail-reader/glasses/app"
import type { Screen } from "@gmail-reader/glasses/screen"
import { createDemoApi } from "@gmail-reader/shared/demo"
import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react"

import { GlassesScreen } from "@/components/glasses-screen"

const DOUBLE_TAP_MS = 250

/** The real app of the glasses with invented emails. It never calls the server. */
export function GlassesDemo() {
  const [app, setApp] = useState<GlassesApp>()
  const [screen, setScreen] = useState<Screen>([])
  const waitingTap = useRef<number>(undefined)

  useEffect(() => {
    const next = createApp({
      api: createDemoApi(),
      draw: setScreen,
      leave: () => {}, // on the glasses this closes the app
    })
    setApp(next)
    const stop = next.start()
    return () => {
      stop()
      window.clearTimeout(waitingTap.current)
    }
  }, [])

  function onKeyDown(event: KeyboardEvent) {
    const action = { ArrowUp: app?.swipeUp, ArrowDown: app?.swipeDown, Enter: app?.tap, Escape: app?.doubleTap }[event.key]
    if (!action) return
    event.preventDefault() // the arrows would also scroll the page
    action()
  }

  // The first click waits a moment, because it can be half of a double tap.
  function onClick(event: MouseEvent) {
    window.clearTimeout(waitingTap.current)
    if (event.detail > 1) app?.doubleTap()
    else waitingTap.current = window.setTimeout(() => app?.tap(), DOUBLE_TAP_MS)
  }

  const hint = hintFor(screen)
  const words = screen
    .filter(({ name }) => name !== "header")
    .map(({ content }) => content.trim())
    .filter(Boolean)
    .join(". ")

  return (
    <div className="mx-auto w-full max-w-[min(960px,calc((100svh-24rem)*2))] min-w-[min(100%,480px)]">
      <div
        role="group"
        tabIndex={0}
        aria-label="Display of the glasses. Arrow up and down to swipe, Enter to tap, Escape to double tap."
        onKeyDown={onKeyDown}
        onClick={onClick}
        className="cursor-pointer touch-manipulation bg-[#03180d]/60 shadow-[0_0_60px_30px_rgb(3_24_13/0.6)] select-none"
      >
        <GlassesScreen screen={screen} />
        <p aria-live="polite" className="sr-only">
          {words}
        </p>
      </div>
      <p className="mt-7 min-h-[1.5em] text-note">{hint}</p>
      <div className="relative mt-2 flex flex-wrap justify-center gap-x-7 text-lg">
        <button type="button" onClick={app?.swipeUp} className="text-button">Swipe up</button>
        <button type="button" onClick={app?.swipeDown} className="text-button">Swipe down</button>
        <button type="button" onClick={app?.tap} className="text-button">Tap</button>
        <button type="button" onClick={app?.doubleTap} className="text-button">Double tap</button>
        <button type="button" onClick={app?.askToClear} className="text-button">Tap and hold</button>
      </div>
    </div>
  )
}

/** Tells visitors what they can do now. On the real glasses I know the gestures. */
function hintFor(screen: Screen) {
  const has = (name: string) => screen.some((area) => area.name === name)
  if (has("card") || has("question")) return "Swipe to choose, tap to confirm. Double tap to go back."
  if (has("todo")) return "Tap to add the to-do, swipe for the full email. Double tap to go back."
  if (has("summary") || has("page")) return "Swipe to read the email. Double tap to go back."
  if (screen.some(({ name, content }) => name === "header" && content.includes("> "))) return "Tap to open the other list."
  return "Swipe to move, tap to open."
}
