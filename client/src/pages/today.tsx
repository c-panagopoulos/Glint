import { World } from "@/components/world"
import type { ImportantEmail, Task } from "@/data/today"
import { useToday } from "@/hooks/use-today"
import { cn } from "@/lib/cn"
import { clockTime, langOf } from "@/lib/text"

export function Today() {
  const { emails, tasks, canUndo, toggleTask, clearAll, undoClear } = useToday()
  const empty = emails.length === 0 && tasks.length === 0

  return (
    <>
      <World calm />
      <main className="mx-auto grid max-w-[1320px] gap-14 px-6 pt-16 pb-18 text-lg lg:px-16 lg:pt-22 lg:pb-24">
        <h1 aria-live="polite" className="text-[clamp(2.5rem,5.4vw,5.25rem)] leading-[1.04] font-light tracking-[-0.035em] text-balance">
          {empty ? "All clear." : headline(emails.length)}
        </h1>

        {empty ? (
          <div className="grid justify-items-start gap-3 text-[22px]">
            <p>New emails appear here when they matter.</p>
            {canUndo && (
              <button type="button" onClick={undoClear} className="text-button">
                Undo
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="grid gap-16 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:gap-28">
              <section aria-label="Important emails" className="grid content-start gap-13">
                {emails.map((email) => (
                  <Email key={email.id} email={email} />
                ))}
              </section>
              <ToDo tasks={tasks} onToggle={toggleTask} />
            </div>
            <p className="flex flex-wrap items-center gap-x-7 gap-y-1">
              <button type="button" onClick={clearAll} className="text-button text-[22px]">
                Clear all
              </button>
              <span className="text-base text-lens-low">Your emails stay in Gmail.</span>
            </p>
          </>
        )}
      </main>
    </>
  )
}

const NUMBERS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"]

function headline(count: number) {
  const number = NUMBERS[count] ?? String(count)
  return count === 1 ? "One email matters today." : `${number} emails matter today.`
}

/** The model's words are large. The sender's words are small and in quotes. */
function Email({ email }: { email: ImportantEmail }) {
  return (
    <article className="grid gap-3.5">
      <div>
        <p className="text-base text-lens-low">The model wrote</p>
        <h2 lang={langOf(email.summary)} className="mt-0.5 text-[clamp(1.4375rem,2.1vw,1.9375rem)] leading-tight tracking-[-0.012em] text-pretty">
          {email.summary}
        </h2>
      </div>
      <div>
        <p className="text-base text-lens-low">
          {email.sender} wrote at <time dateTime={email.receivedAt}>{clockTime(email.receivedAt)}</time>
        </p>
        <blockquote lang={langOf(email.excerpt)} className="mt-0.5 text-pretty">
          “{email.excerpt}”
        </blockquote>
      </div>
    </article>
  )
}

function ToDo({ tasks, onToggle }: { tasks: Task[]; onToggle: (id: string) => void }) {
  return (
    <section aria-labelledby="to-do" className="self-start">
      <h2 id="to-do" className="mb-2 text-base text-lens-low">
        To do
      </h2>
      {tasks.map(({ id, text, done }) => (
        <label
          key={id}
          className="flex min-h-12 items-center gap-3.5 rounded-xs text-xl has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-focus"
        >
          <input type="checkbox" checked={done} onChange={() => onToggle(id)} className="sr-only" />
          <span aria-hidden="true" className="w-[1.5em] shrink-0">
            {done ? "[x]" : "[ ]"}
          </span>
          <span lang={langOf(text)} className={cn(done && "text-lens-low line-through")}>
            {text}
          </span>
        </label>
      ))}
    </section>
  )
}
