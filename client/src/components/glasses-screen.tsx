import { getCategory, langOf, PRIORITY_LABEL, type Email } from "@/lib/inbox"

/** Lines under the title. The G2 display is 576 × 288. */
const ROWS = 7

interface GlassesScreenProps {
  emails: Email[]
  index: number
  open: boolean
  /** Two lines to show when there are no emails. */
  message: [string, string]
}

/** Black screen, green text, one font size. Everything scales with its width. */
export function GlassesScreen({
  emails,
  index,
  open,
  message,
}: GlassesScreenProps) {
  const current = emails.at(index)

  return (
    <div className="@container aspect-2/1 w-full overflow-hidden rounded-[14px] bg-black shadow-[0_0_0_1px_#2f8f52,0_0_56px_rgb(77_255_138/0.16)]">
      <div className="h-[50cqw] px-[3.82cqw] py-[2.78cqw] text-[3.65cqw] leading-[5.55cqw] font-medium text-screen">
        {!current ? (
          <>
            <p className="text-screen-dim">Inbox</p>
            <p>{message[0]}</p>
            <p className="text-screen-dim">{message[1]}</p>
          </>
        ) : (
          <>
            <p className="flex justify-between text-screen-dim">
              <span>
                {open
                  ? `${PRIORITY_LABEL[current.priority]} priority, ${getCategory(current.category).label}`
                  : "Inbox"}
              </span>
              <span>
                {index + 1}/{emails.length}
              </span>
            </p>
            {open ? (
              <OpenEmail email={current} />
            ) : (
              <Rows emails={emails} index={index} />
            )}
          </>
        )}
      </div>
    </div>
  )
}

function Rows({ emails, index }: { emails: Email[]; index: number }) {
  const start = Math.floor(index / ROWS) * ROWS

  return (
    <ul>
      {emails.slice(start, start + ROWS).map((email, row) => {
        const selected = start + row === index
        return (
          <li
            key={email.id}
            aria-current={selected || undefined}
            className="flex"
          >
            <span aria-hidden="true" className="w-[0.95em] shrink-0">
              {selected && ">"}
            </span>
            <span aria-hidden="true" className="w-[0.65em] shrink-0">
              {email.priority === "high" && "!"}
            </span>
            <span lang={langOf(email.summary)} className="truncate">
              {email.summary}
            </span>
          </li>
        )
      })}
    </ul>
  )
}

function OpenEmail({ email }: { email: Email }) {
  return (
    <>
      <p lang={langOf(email.summary)} className="mb-[2.78cqw] line-clamp-3">
        {email.summary}
      </p>
      <p className="truncate">{email.sender}</p>
      <p lang={langOf(email.subject)} className="truncate text-screen-dim">
        {email.subject}
      </p>
      <p className="truncate text-screen-dim">
        Why {email.priority}: {email.reason}
      </p>
    </>
  )
}
