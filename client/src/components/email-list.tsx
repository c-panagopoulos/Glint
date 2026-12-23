import { ChevronDown } from "lucide-react"

import { EmailRow } from "@/components/email-row"
import { Card } from "@/components/ui/card"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { Skeleton } from "@/components/ui/skeleton"
import { plural, PRIORITY_LABEL, type Email, type Priority } from "@/lib/inbox"

interface EmailGroupProps {
  priority: Priority
  emails: Email[]
  now: number
  onGlassesId?: string
}

export function EmailGroup({
  priority,
  emails,
  now,
  onGlassesId,
}: EmailGroupProps) {
  if (emails.length === 0) return null

  return (
    <section aria-labelledby={`${priority}-title`}>
      <h2 id={`${priority}-title`} className="mb-2.5 font-semibold">
        {PRIORITY_LABEL[priority]} priority
      </h2>
      <Card className="divide-y">
        {emails.map((email) => (
          <EmailRow
            key={email.id}
            email={email}
            now={now}
            onGlasses={email.id === onGlassesId}
          />
        ))}
      </Card>
    </section>
  )
}

/** Low priority emails, closed until someone asks for them. */
export function EverythingElse({
  emails,
  now,
}: {
  emails: Email[]
  now: number
}) {
  if (emails.length === 0) return null

  return (
    <Collapsible>
      <Card>
        <CollapsibleTrigger className="group flex min-h-14 w-full items-center gap-2.5 rounded-xl px-5 text-left font-semibold focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-ring">
          Everything else
          <span className="font-normal text-muted-foreground">
            {plural(emails.length, "low priority email")}
          </span>
          <ChevronDown
            aria-hidden="true"
            className="ml-auto size-[18px] shrink-0 group-data-[state=open]:rotate-180 motion-safe:transition-transform"
          />
        </CollapsibleTrigger>
        <CollapsibleContent className="divide-y border-t">
          {emails.map((email) => (
            <EmailRow key={email.id} email={email} now={now} />
          ))}
        </CollapsibleContent>
      </Card>
    </Collapsible>
  )
}

const SKELETON_WIDTHS = ["w-[92%]", "w-[78%]", "w-[86%]", "w-[70%]"]

export function EmailListSkeleton() {
  return (
    <Card aria-hidden="true" className="divide-y">
      {SKELETON_WIDTHS.map((width) => (
        <div key={width} className="flex gap-4 p-5">
          <Skeleton className="hidden size-10 shrink-0 md:block" />
          <div className="grid flex-1 gap-2.5">
            <Skeleton className={`h-5 ${width}`} />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-1/3" />
          </div>
        </div>
      ))}
    </Card>
  )
}
