import { TriangleAlert } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

interface ServerErrorProps {
  title: string
  text: string
  onRetry?: () => void
  onOpenDemo?: () => void
}

export function ServerError({ title, text, onRetry, onOpenDemo }: ServerErrorProps) {
  return (
    <Card
      role="alert"
      className="flex flex-wrap items-center gap-x-6 gap-y-4 p-5"
    >
      <span
        aria-hidden="true"
        className="grid size-11 shrink-0 place-items-center rounded-xl bg-high text-high-foreground"
      >
        <TriangleAlert className="size-[22px]" />
      </span>
      <div className="min-w-0 flex-[1_1_200px]">
        <h2 className="text-[17px] leading-snug font-semibold">
          {title}
        </h2>
        <p className="mt-0.5 text-pretty text-muted-foreground">
          {text}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {onOpenDemo && (
          <Button variant="outline" onClick={onOpenDemo}>
            Open the demo
          </Button>
        )}
        {onRetry && <Button onClick={onRetry}>Try again</Button>}
      </div>
    </Card>
  )
}
