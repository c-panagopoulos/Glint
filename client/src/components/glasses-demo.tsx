import { createApp, type GlassesApp } from "@gmail-reader/glasses/app"
import { mark, thickLine, thinLine, type Area, type Screen } from "@gmail-reader/glasses/screen"
import { getTextWidth } from "@gmail-reader/glasses/text"
import { createDemoApi } from "@gmail-reader/shared/demo"
import { motion, useInView, useReducedMotion } from "motion/react"
import { useEffect, useRef, useState } from "react"

import { GUIDE, GuideFrame, GuidePanel } from "@/components/demo-guide"
import { GlassesScreen, VIEW } from "@/components/glasses-screen"
import { cn } from "@/lib/cn"

/** The real app of the glasses with invented emails. It never calls the server. */
export function GlassesDemo() {
  const [app, setApp] = useState<GlassesApp>()
  const [screen, setScreen] = useState<Screen>([])
  const [run, setRun] = useState(0) // a new run starts the app and the guide from the beginning
  const [stepIndex, setStepIndex] = useState(0)
  const display = useRef<HTMLDivElement>(null)
  const controls = useRef<HTMLDivElement>(null) // the bar and the display
  const root = useRef<HTMLDivElement>(null)
  // The guide starts when visitors arrive, so they see the first step begin.
  const arrived = useInView(root, { once: true, amount: 0.5 })
  const reduced = useReducedMotion()

  useEffect(() => {
    const next = createApp({
      api: createDemoApi(),
      draw: setScreen,
      leave: () => {}, // on the glasses this closes the app
    })
    setApp(next)
    return next.start()
  }, [run])

  const view = app?.currentView()
  if (!app || !view) return <div ref={root} className="min-h-[60svh]" />

  const guiding = stepIndex < GUIDE.length
  const step = arrived ? GUIDE[stepIndex] : undefined
  const isTarget = (name: string) => step?.target === name

  function goOn() {
    if (!app || !step) return
    step.action?.(app)
    if (stepIndex === GUIDE.length - 1) app.openTab("mail") // visitors continue from the first screen
    setStepIndex(stepIndex + 1)
  }

  /** The pressed button may disappear or stop working. The keyboard then continues at the display. */
  function keepFocus() {
    requestAnimationFrame(() => {
      const focused = document.activeElement
      if (!focused || focused === document.body || focused.matches(":disabled")) {
        display.current?.focus({ preventScroll: true })
      }
    })
  }

  // During the guide only its target works, and it leads to the next step.
  const control = (name: string, action: () => void) => ({
    disabled: guiding && !(isTarget(name) && step?.action),
    onClick: () => {
      if (guiding) goOn()
      else action()
      keepFocus()
    },
  })

  const barButton = (name: string, label: string, action: () => void, enabled = true, current?: boolean) => {
    const { disabled, onClick } = control(name, action)
    return (
      <button
        type="button"
        data-target={name}
        aria-current={current}
        disabled={disabled || !enabled}
        onClick={onClick}
        className={cn(
          "min-h-11 px-1 whitespace-nowrap sm:px-2 text-quiet underline-offset-[0.4em] transition-[opacity,color] duration-300 enabled:hover:text-voice disabled:cursor-default disabled:opacity-35",
          !current && "enabled:hover:underline", // the open tab has its own line
          isTarget(name) && "text-voice"
        )}
      >
        {label}
      </button>
    )
  }
  const tab = (name: "mail" | "todo", label: string) => {
    const open = view.tab === name
    return (
      <span className="relative">
        {barButton(label, label, () => app.openTab(name), true, open)}
        {open && (
          <motion.span
            layoutId="open-tab" // the same line in both tabs, so it moves from one to the other
            transition={{ duration: reduced ? 0 : 0.3, ease: [0.2, 0.7, 0.2, 1] }}
            className="absolute inset-x-0 bottom-0 h-0.5 bg-voice"
          />
        )}
      </span>
    )
  }

  /** What a click on an area of the display does. */
  function actionOf({ name }: Area): (() => void) | undefined {
    if (!app || !view) return
    if (name.startsWith("row")) return () => app.openRow(Number(name.slice(3)))
    if (name === "todo" && view.canAdd) return app.tap
    if (name === "first") return () => app.choose(false)
    if (name === "second") return () => app.choose(true)
  }

  // Without the times: they change every minute, and all of it would be announced again.
  const words = screen
    .filter(({ name }) => name !== "header")
    .map(({ content }) => spoken(content.replace(/ +(just now|\S+ \S+ ago)$/gm, "")))
    .filter(Boolean)
    .join(" ")

  return (
    <div ref={root} className="flex w-full flex-col gap-7 lg:flex-row lg:items-center lg:gap-12">
      <div
        ref={controls}
        className="relative mx-auto w-full max-w-[min(960px,calc((100svh-29.5rem)*1.94))] min-w-[min(100%,440px)] lg:mx-0 lg:max-w-[min(960px,calc((100svh-25rem)*1.94))] lg:min-w-[480px]"
      >
        <nav aria-label="App" className="mb-5 flex flex-wrap items-center justify-between gap-x-2 text-base sm:text-lg">
          <div className="flex gap-1.5 sm:gap-5">
            {view.canGoBack ? (
              barButton("Back", "← Back", app.doubleTap)
            ) : (
              <>
                {tab("mail", "Mail")}
                {tab("todo", "To do")}
              </>
            )}
          </div>
          <div className="flex gap-1.5 sm:gap-4">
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
          data-target="display"
          role="group"
          tabIndex={-1}
          aria-label="Display of the glasses"
          className="relative bg-[#03180d]/60 shadow-[0_0_60px_30px_rgb(3_24_13/0.6)] select-none"
        >
          <GlassesScreen screen={screen} spotlight={step?.target} tab={view.tab} open={view.canGoBack} />
          <p aria-live="polite" className="sr-only">
            {words}
          </p>
          {screen.map((area) => {
            const action = actionOf(area)
            if (!action && !isTarget(area.name)) return null
            const style = placeOf(area)
            if (!action) return <div key={area.name} data-target={area.name} style={style} className="absolute" />
            const { disabled, onClick } = control(area.name, action)
            return (
              <button
                key={area.name}
                type="button"
                data-target={area.name}
                aria-label={spoken(area.content)}
                disabled={disabled}
                onClick={onClick}
                style={style}
                className="absolute rounded-lg transition-colors enabled:hover:bg-lens/10 enabled:active:bg-lens/20 disabled:cursor-default"
              />
            )
          })}
          {!view.canGoBack &&
            closedTabs(screen, view.tab).map(({ label, style }) => (
              // The bar above has the same buttons, so the keyboard and screen readers skip these.
              <button
                key={label}
                type="button"
                tabIndex={-1}
                aria-hidden="true"
                {...control(label, () => app.openTab(label === "Mail" ? "mail" : "todo"))}
                style={style}
                className="absolute rounded-lg transition-colors enabled:hover:bg-lens/10 enabled:active:bg-lens/20 disabled:cursor-default"
              />
            ))}
        </div>

        <GuideFrame container={controls} step={step} layout={screen} />
      </div>

      <GuidePanel
        index={stepIndex}
        onNext={() => {
          goOn()
          keepFocus()
        }}
        onSkip={() => {
          setStepIndex(GUIDE.length)
          keepFocus()
        }}
        onRestart={() => {
          setRun(run + 1)
          setStepIndex(0)
          keepFocus()
        }}
      />
    </div>
  )
}

/** The text of an area without the marks and spaces that are only for the eyes. */
function spoken(content: string) {
  return content.replace(new RegExp(`[${mark}${thinLine}${thickLine}]`, "g"), "").replace(/\s+/g, " ").trim()
}

/** The place of an area over the drawing, with a little space around its text. */
function placeOf({ name, x, y, width, height, content }: Area) {
  const isChoice = name === "first" || name === "second" // their areas reach the edge of the display
  const space = 4
  return place(x - space, y - space, (isChoice ? getTextWidth(content) : width) + 2 * space, height + 2 * space)
}

/**
 * The tabs in the top row of the display that are not open.
 * The glasses get the row as one text, so the place of each tab comes from the width of the text.
 */
function closedTabs(screen: Screen, open: "mail" | "todo") {
  const header = screen.find(({ name }) => name === "header")
  if (!header) return []
  return [...header.content.matchAll(/(Mail|To do) [\d/]+/g)]
    .filter(([, label]) => label !== (open === "mail" ? "Mail" : "To do"))
    .map(({ 0: text, 1: label = "", index }) => {
      const x = header.x + getTextWidth(header.content.slice(0, index))
      // Up to the edge of the display, so it is large enough for a finger.
      return { label, style: place(x - 14, VIEW.y, getTextWidth(text) + 28, header.height + 4 - VIEW.y) }
    })
}

/** From the pixels of the glasses to percent of the drawing. */
function place(x: number, y: number, width: number, height: number) {
  const percent = (value: number, all: number) => `${(value / all) * 100}%`
  return {
    left: percent(x - VIEW.x, VIEW.width),
    top: percent(y - VIEW.y, VIEW.height),
    width: percent(width, VIEW.width),
    height: percent(height, VIEW.height),
  }
}
