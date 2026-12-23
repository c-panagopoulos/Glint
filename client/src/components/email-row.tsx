import { Badge } from "@/components/ui/badge"
import {
  getCategory,
  langOf,
  PRIORITY_LABEL,
  timeAgo,
  type Email,
  type Priority,
} from "@/lib/inbox"
import { cn } from "@/lib/utils"

interface EmailRowProps {
  email: Email
  now: number
  onGlasses?: boolean
}

export function EmailRow({ email, now, onGlasses = false }: EmailRowProps) {
  const { icon: Icon, label } = getCategory(email.category)

  return (
    <article
      className={cn(
        "grid gap-2 p-4 md:grid-cols-[40px_minmax(0,1fr)_auto] md:gap-x-4 md:px-5 md:py-[18px]",
        onGlasses && "bg-glass-surface"
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "hidden size-10 place-items-center rounded-lg bg-secondary md:grid",
          onGlasses && "bg-glass text-background"
        )}
      >
        <Icon className="size-5" />
      </span>

      <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[13px] md:order-last md:max-w-64 md:content-start md:justify-end">
        <PriorityBadge priority={email.priority} />
        <Badge>{label}</Badge>
        <time
          dateTime={email.receivedAt}
          className="ml-auto text-muted-foreground md:ml-0 md:w-full md:text-right"
        >
          {timeAgo(email.receivedAt, now)}
        </time>
      </div>

      <div className="min-w-0">
        <h3
          lang={langOf(email.summary)}
          className={cn(
            "text-base leading-snug font-semibold tracking-[-0.01em] text-pretty",
            email.priority === "high" && "text-lg leading-snug",
            email.priority === "low" && "font-medium"
          )}
        >
          {email.summary}
        </h3>
        <p className="mt-1 flex flex-wrap gap-x-2.5">
          <span className="font-medium">{email.sender}</span>
          <span lang={langOf(email.subject)} className="text-muted-foreground">
            {email.subject}
          </span>
        </p>
        <p className="mt-0.5 text-muted-foreground">
          Why {email.priority}: {email.reason}
        </p>
        {onGlasses && (
          <p className="mt-1.5 font-semibold text-glass">Shown in the preview</p>
        )}
      </div>
    </article>
  )
}

const BARS: Record<Priority, number> = { high: 3, medium: 2, low: 1 }

/** Word, number of bars and colour, so colour is never the only sign. */
function PriorityBadge({ priority }: { priority: Priority }) {
  const bars = BARS[priority]

  return (
    <Badge variant={priority}>
      <svg
        viewBox="0 0 13 13"
        fill="currentColor"
        aria-hidden="true"
        className="size-3"
      >
        <rect x="0" y="8" width="3" height="5" />
        <rect x="5" y="4" width="3" height="9" opacity={bars > 1 ? 1 : 0.3} />
        <rect x="10" y="0" width="3" height="13" opacity={bars > 2 ? 1 : 0.3} />
      </svg>
      {PRIORITY_LABEL[priority]}
    </Badge>
  )
}
