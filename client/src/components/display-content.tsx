import { useId, useRef, useState, type KeyboardEvent } from "react"

import { cn } from "@/lib/cn"
import { langOf } from "@/lib/text"

/**
 * PLACEHOLDER. What the display shows in the "Try it" scene.
 * Replace this component with your own: it only has to fill its parent.
 */
const TABS = ["Mail", "To do"] as const
type Tab = (typeof TABS)[number]

export function DisplayContent() {
  const [tab, setTab] = useState<Tab>("Mail")
  const id = useId()
  const list = useRef<HTMLDivElement>(null)

  function onKeyDown(event: KeyboardEvent) {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return
    const next = tab === "Mail" ? 1 : 0
    setTab(TABS[next])
    list.current?.querySelectorAll("button")[next]?.focus()
  }

  return (
    <>
      <div ref={list} role="tablist" aria-label="Display" onKeyDown={onKeyDown} className="flex shrink-0 gap-[2em]">
        {TABS.map((name) => (
          <button
            key={name}
            type="button"
            role="tab"
            id={`${id}-${name}`}
            aria-selected={name === tab}
            aria-controls={`${id}-panel`}
            tabIndex={name === tab ? 0 : -1}
            onClick={() => setTab(name)}
            className={cn(
              "min-h-11",
              name === tab ? "underline decoration-2 underline-offset-[0.36em]" : "text-lens-low"
            )}
          >
            {name}
          </button>
        ))}
      </div>
      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-${tab}`} className="flex min-h-0 flex-1 flex-col">
        {tab === "Mail" ? <Mail /> : <ToDo />}
      </div>
    </>
  )
}

const MAILS = [
  { summary: "An API key expires in 3 days.", sender: "Example Cloud", time: "10:19", subject: "Your API key expires in 3 days" },
  { summary: "Can you join the interview tomorrow?", sender: "Maria", time: "08:40", subject: "Interview tomorrow at 11:00" },
]

function Mail() {
  const [open, setOpen] = useState<number>()
  const mail = open === undefined ? undefined : MAILS[open]

  if (mail) {
    return (
      <>
        <div className="flex min-h-0 flex-1 flex-col justify-center gap-[0.35em]">
          <p>{mail.summary}</p>
          <p className="text-lens-low">
            {mail.sender} wrote: “{mail.subject}”
          </p>
        </div>
        <button type="button" autoFocus onClick={() => setOpen(undefined)} className="text-button shrink-0 self-start">
          Back
        </button>
      </>
    )
  }

  return MAILS.map(({ summary, sender, time }, index) => (
    <button
      key={summary}
      type="button"
      onClick={() => setOpen(index)}
      className="flex min-h-0 w-full flex-1 flex-col justify-center text-left"
    >
      <span className="block w-full truncate">{summary}</span>
      <span className="block w-full truncate text-lens-low">
        {sender}, {time}
      </span>
    </button>
  ))
}

const TASKS = ["Create a new API key", "Answer Maria", "Πληρωμή ρεύματος έως 30/12"]

function ToDo() {
  const [done, setDone] = useState(TASKS.slice(2))

  return TASKS.map((task) => {
    const checked = done.includes(task)
    return (
      <button
        key={task}
        type="button"
        role="checkbox"
        aria-checked={checked}
        onClick={() => setDone(checked ? done.filter((other) => other !== task) : [...done, task])}
        className="flex min-h-0 w-full flex-1 items-center text-left"
      >
        <span aria-hidden="true" className="w-[2em] shrink-0">
          {checked ? "[x]" : "[ ]"}
        </span>
        <span lang={langOf(task)} className={cn("truncate", checked && "text-lens-low line-through")}>
          {task}
        </span>
      </button>
    )
  })
}
