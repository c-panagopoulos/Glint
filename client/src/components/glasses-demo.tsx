import { createApp, type GlassesApp } from "@gmail-reader/glasses/app"
import type { Area, Screen } from "@gmail-reader/glasses/screen"
import { getTextWidth } from "@gmail-reader/glasses/text"
import { createDemoApi } from "@gmail-reader/shared/demo"
import { useEffect, useRef, useState } from "react"

import { GlassesScreen, VIEW } from "@/components/glasses-screen"
import { cn } from "@/lib/cn"

interface GuideStep {
  text: string
  /** What the step points at: areas of the display, or a button of the bar above it. */
  target: string[]
  /** "Next" does the same as a click on the target. */
  next?: (app: GlassesApp) => void
}

const GUIDE: GuideStep[] = [
  { text: "Only the emails that matter are here. Open the first one.", target: ["row0"], next: (app) => app.openRow(0) },
  { text: "The model wrote this summary, so I do not need to read the whole email.", target: ["summary"] },
  { text: "It also recommends a to-do. Add it to the list.", target: ["todo"], next: (app) => app.tap() },
  { text: "Now go back to the emails.", target: ["Back"], next: (app) => app.doubleTap() },
  { text: "What you added is in the other list. Open it.", target: ["To do"], next: (app) => app.openTab("todo") },
  { text: "Here it is, so I cannot forget it. Now try the app yourself.", target: ["row0"] },
]

/** The real app of the glasses with invented emails. It never calls the server. */
export function GlassesDemo() {
  const [app, setApp] = useState<GlassesApp>()
  const [screen, setScreen] = useState<Screen>([])
  const [run, setRun] = useState(0) // a new run starts the app and the guide from the beginning
  const [stepIndex, setStepIndex] = useState(0)
  const display = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const next = createApp({
      api: createDemoApi(),
      draw: setScreen,
      leave: () => {}, // on the glasses this closes the app
    })
    setApp(next)
    return next.start()
  }, [run])

  if (!app) return null

  const view = app.currentView()
  const step = GUIDE[stepIndex] // undefined after the guide
  const isTarget = (name: string) => step?.target.includes(name) ?? false

  function goOn() {
    if (app) step?.next?.(app)
    setStepIndex(stepIndex + 1)
  }

  // During the guide only its target works, and it leads to the next step.
  const control = (name: string, action: () => void) => ({
    disabled: step !== undefined && !(isTarget(name) && step.next),
    onClick: step ? goOn : action,
  })

  const barButton = (name: string, label: string, action: () => void, enabled = true) => {
    const { disabled, onClick } = control(name, action)
    return (
      <button
        type="button"
        disabled={disabled || !enabled}
        onClick={onClick}
        className={cn(
          "min-h-11 px-1 whitespace-nowrap underline-offset-[0.4em] transition-opacity enabled:hover:underline text-quiet enabled:hover:text-voice disabled:cursor-default disabled:opacity-35",
          isTarget(name) && "outline-2 outline-offset-2 outline-focus"
        )}
      >
        {label}
      </button>
    )
  }
  const tabClass = (open: boolean) => cn("border-b-2", open ? "border-voice" : "border-transparent")

  /** What a click on an area of the display does. */
  function actionOf({ name }: Area): (() => void) | undefined {
    if (!app) return
    if (name.startsWith("row")) return () => app.openRow(Number(name.slice(3)))
    if (name === "todo" && view.canAdd) return app.tap
    if (name === "first") return () => app.choose(false)
    if (name === "second") return () => app.choose(true)
  }

  const words = screen
    .filter(({ name }) => name !== "header")
    .map(({ content }) => content.trim())
    .filter(Boolean)
    .join(". ")

  return (
    <div className="mx-auto w-full max-w-[min(960px,calc((100svh-27rem)*2))] min-w-[min(100%,480px)]">
      <nav aria-label="App" className="mb-5 flex items-center justify-between gap-2 text-base sm:text-lg">
        <div className="flex gap-1.5 sm:gap-5">
          {view.canGoBack ? (
            barButton("Back", "← Back", app.doubleTap)
          ) : (
            <>
              <span aria-current={view.tab === "mail" || undefined} className={tabClass(view.tab === "mail")}>
                {barButton("Mail", `Mail ${view.mailCount}`, () => app.openTab("mail"))}
              </span>
              <span aria-current={view.tab === "todo" || undefined} className={tabClass(view.tab === "todo")}>
                {barButton("To do", `To do ${view.todoCount}`, () => app.openTab("todo"))}
              </span>
            </>
          )}
        </div>
        <div className="flex gap-1.5 sm:gap-4">
          {!view.canGoBack && view.tab === "mail" && view.mailCount > 0 && barButton("Clear all", "Clear all", app.askToClear)}
          {(view.hasPrevious || view.hasNext) && (
            <>
              {barButton("Up", "Up", () => app.turnPage(-1), view.hasPrevious)}
              {barButton("Down", "Down", () => app.turnPage(1), view.hasNext)}
            </>
          )}
        </div>
      </nav>

      <div
        ref={display}
        role="group"
        tabIndex={-1}
        aria-label="Display of the glasses"
        className="relative bg-[#03180d]/60 shadow-[0_0_60px_30px_rgb(3_24_13/0.6)] outline-none select-none"
      >
        <GlassesScreen screen={screen} spotlight={step?.target} />
        <p aria-live="polite" className="sr-only">
          {words}
        </p>
        {screen.map((area) => {
          const action = actionOf(area)
          if (!action && !isTarget(area.name)) return null
          const place = placeOf(area)
          const highlight = isTarget(area.name) && "outline-2 outline-focus"
          if (!action) return <div key={area.name} style={place} className={cn("absolute rounded-xs", highlight)} />
          const { disabled, onClick } = control(area.name, action)
          return (
            <button
              key={area.name}
              type="button"
              aria-label={area.content.replace(/\s+/g, " ").trim()}
              disabled={disabled}
              onClick={() => {
                onClick()
                display.current?.focus({ preventScroll: true }) // this button may disappear
              }}
              style={place}
              className={cn("absolute rounded-xs enabled:hover:bg-lens/10 disabled:cursor-default", highlight)}
            />
          )
        })}
      </div>

      <div className="mt-7 grid min-h-28 content-start justify-items-center gap-1 text-note">
        <p aria-live="polite" className="text-pretty">
          {step ? step.text : "On my glasses I do the same with swipes and taps."}
        </p>
        {step ? (
          <p className="flex items-center gap-7 text-lg">
            <span className="text-quiet">
              {stepIndex + 1} of {GUIDE.length}
            </span>
            <button type="button" onClick={goOn} className="text-button">
              {stepIndex === GUIDE.length - 1 ? "Try it myself" : "Next"}
            </button>
            {stepIndex < GUIDE.length - 1 && (
              <button type="button" onClick={() => setStepIndex(GUIDE.length)} className="text-button text-quiet">
                Skip the guide
              </button>
            )}
          </p>
        ) : (
          <button
            type="button"
            onClick={() => {
              setRun(run + 1)
              setStepIndex(0)
            }}
            className="text-button text-lg"
          >
            Show the guide again
          </button>
        )}
      </div>
    </div>
  )
}

/** The place of an area over the drawing, with a little space around its text. */
function placeOf({ name, x, y, width, height, content }: Area) {
  const isChoice = name === "first" || name === "second" // their areas reach the edge of the display
  const space = 4
  const percent = (value: number, all: number) => `${(value / all) * 100}%`
  return {
    left: percent(x - space - VIEW.x, VIEW.width),
    top: percent(y - space - VIEW.y, VIEW.height),
    width: percent((isChoice ? getTextWidth(content) : width) + 2 * space, VIEW.width),
    height: percent(height + 2 * space, VIEW.height),
  }
}
