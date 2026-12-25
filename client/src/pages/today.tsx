import type { ClassifiedEmail } from "@gmail-reader/shared"
import { senderName } from "@gmail-reader/shared/format"
import { useEffect, useState } from "react"

import { PauseButton } from "@/components/pause-button"
import { World } from "@/components/world"
import { useToday, type Task } from "@/hooks/use-today"
import { cn } from "@/lib/cn"
import { langOf, sentAt } from "@/lib/text"

export function Today() {
  const today = useToday()
  const { emails, tasks } = today
  const { title, text } = describe(today)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    document.title = "Today · Glint"
  }, [])

  return (
    <>
      <World calm paused={paused} />
      <header className="absolute top-3 right-3 z-10">
        <PauseButton paused={paused} onToggle={() => setPaused(!paused)} />
      </header>
      <main className="mx-auto grid max-w-[1320px] gap-14 px-6 pt-16 pb-18 text-lg lg:px-16 lg:pt-22 lg:pb-24">
        <h1 aria-live="polite" className="text-[clamp(2.5rem,5.4vw,5.25rem)] leading-[1.04] tracking-[-0.035em] statement">
          {title}
        </h1>

        <Problems today={today} />

        {(emails.length > 0 || tasks.length > 0) && (
          <div className="grid gap-16 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:gap-28">
            <section aria-label="Important emails" className="grid content-start gap-13">
              {emails.length === 0 && <p className="text-[22px]">{text}</p>}
              {emails.map((email) => (
                <Email
                  key={email.id}
                  email={email}
                  added={tasks.some((task) => task.id === email.id)}
                  onAdd={today.addTask}
                  loadText={today.loadText}
                />
              ))}
            </section>
            {tasks.length > 0 && <ToDo tasks={tasks} onToggle={today.toggleTask} />}
          </div>
        )}
        {emails.length === 0 && tasks.length === 0 && <p className="text-[22px]">{text}</p>}

        {(emails.length > 0 || today.canUndo) && (
          <p className="flex flex-wrap items-center gap-x-7 gap-y-1">
            {emails.length > 0 && (
              <button type="button" onClick={today.clearAll} className="text-button text-[22px]">
                Clear all
              </button>
            )}
            {today.canUndo && (
              <button type="button" onClick={today.undoClear} className="text-button text-[22px]">
                Undo
              </button>
            )}
            <span className="text-base text-quiet">Your emails stay in Gmail.</span>
          </p>
        )}
        {/* At the bottom of the screen, because the button can be anywhere on the page. */}
        <p role="status" className="sticky bottom-0 -mx-2 bg-night/90 px-2 empty:hidden">
          {today.changeFailed && <span className="block py-4">The last change was not saved. Try it again.</span>}
        </p>
      </main>
    </>
  )
}

const NUMBERS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"]

/** The large title, and the text below it when there are no emails. */
function describe({ emails, loading, checking, unavailable, problem }: ReturnType<typeof useToday>) {
  const count = emails.length
  if (count === 1) return { title: "One email matters." }
  if (count > 1) return { title: `${NUMBERS[count] ?? count} emails matter.` }

  if (unavailable) return { title: "The server does not answer.", text: "Your emails are safe in Gmail." }
  if (loading) return { title: "One moment.", text: "Loading your emails." }
  if (checking) return { title: "Reading your emails.", text: "The important ones appear here, one by one." }
  // After a failed check we cannot promise that nothing important is waiting.
  if (problem) return { title: "The last check failed.", text: "Something important may be missing." }
  return { title: "All clear.", text: "New emails appear here when they matter." }
}

function Problems({ today }: { today: ReturnType<typeof useToday> }) {
  const { connectionFailed, unavailable, problem, retry } = today
  if (!connectionFailed && !problem) return null

  return (
    <div role="status" className="grid justify-items-start gap-1">
      {connectionFailed && !unavailable && <p>No connection to the server. These are the last emails it sent.</p>}
      {problem && <p className="max-w-[60ch] wrap-anywhere">The last check had a problem: {problem}</p>}
      {connectionFailed && (
        <button type="button" onClick={retry} className="text-button">
          Try again
        </button>
      )}
    </div>
  )
}

interface EmailProps {
  email: ClassifiedEmail
  /** Its suggestion is already in the to-do list. */
  added: boolean
  onAdd: (emailId: string) => void
  loadText: (emailId: string) => Promise<string>
}

/** The model's words are large. The sender's words are small and in quotes. */
function Email({ email, added, onAdd, loadText }: EmailProps) {
  const { summary, todo } = email.classification
  const [open, setOpen] = useState(false)
  const [fullText, setFullText] = useState<string>()
  const [failed, setFailed] = useState(false)

  async function toggle() {
    setOpen(!open)
    if (open || fullText !== undefined) return
    setFailed(false)
    try {
      setFullText((await loadText(email.id)) || "This email has no text.")
    } catch (error) {
      console.error(error)
      setFailed(true)
    }
  }

  return (
    <article className="grid gap-3.5">
      <div>
        <p className="text-base text-quiet">The model wrote</p>
        <h2 lang={langOf(summary)} className="on-lens mt-0.5 text-[clamp(1.4375rem,2.1vw,1.9375rem)] leading-tight tracking-[-0.012em] text-pretty">
          {summary}
        </h2>
      </div>
      <div>
        <p className="text-base text-quiet">
          {senderName(email.from)} wrote <time dateTime={email.receivedAt}>{sentAt(email.receivedAt)}</time>
        </p>
        <blockquote lang={langOf(email.subject)} className="mt-0.5 wrap-anywhere text-pretty">
          “{email.subject}”
        </blockquote>
        {open && (
          <div aria-live="polite" className="mt-4 max-w-[65ch] wrap-anywhere whitespace-pre-line">
            {failed ? (
              <p>Could not load the email. Close it and open it to try again.</p>
            ) : fullText === undefined ? (
              <p>Loading the email.</p>
            ) : (
              <blockquote lang={langOf(fullText)}>{fullText}</blockquote>
            )}
          </div>
        )}
      </div>
      {todo && (
        <div>
          <p className="text-base text-quiet">Recommended to-do</p>
          <p lang={langOf(todo)} className="mt-0.5 text-pretty">
            {todo}
          </p>
        </div>
      )}
      <p className="flex flex-wrap gap-x-7 text-base text-quiet">
        <button type="button" aria-expanded={open} onClick={toggle} className="text-button">
          {open ? "Close the email" : "Read the email"}
        </button>
        {todo && !added && (
          <button type="button" aria-label={`Add to my list: ${todo}`} onClick={() => onAdd(email.id)} className="text-button">
            Add to my list
          </button>
        )}
        {todo && added && <span className="flex min-h-11 items-center text-quiet">On your list</span>}
      </p>
    </article>
  )
}

function ToDo({ tasks, onToggle }: { tasks: Task[]; onToggle: (id: string) => void }) {
  return (
    <section aria-labelledby="to-do" className="self-start">
      <h2 id="to-do" className="mb-2 text-base text-quiet">
        To do
      </h2>
      {tasks.map(({ id, text, done }) => (
        <label
          key={id}
          className="flex min-h-12 items-center gap-3.5 rounded-xs py-1.5 text-xl leading-snug has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-focus"
        >
          <input type="checkbox" checked={done} onChange={() => onToggle(id)} className="sr-only" />
          <span aria-hidden="true" className="w-[1.5em] shrink-0">
            {done ? "[x]" : "[ ]"}
          </span>
          <span lang={langOf(text)} className={cn(done && "text-quiet line-through")}>
            {text}
          </span>
        </label>
      ))}
    </section>
  )
}
