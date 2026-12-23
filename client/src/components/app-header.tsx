import { Glasses } from "lucide-react"

import { Switch } from "@/components/ui/switch"

interface AppHeaderProps {
  status: string
  demo: boolean
  onDemoChange: (demo: boolean) => void
}

export function AppHeader({ status, demo, onDemoChange }: AppHeaderProps) {
  return (
    <header className="border-b">
      <div className="wrap flex min-h-16 items-center gap-3">
        <span
          aria-hidden="true"
          className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground"
        >
          <Glasses className="size-5" />
        </span>
        <div className="mr-auto flex flex-wrap items-baseline gap-x-3.5 leading-tight">
          <span className="text-base font-semibold tracking-tight">
            GmailReader
          </span>
          <span className="text-sm text-muted-foreground">{status}</span>
        </div>
        <div className="flex items-center gap-2.5">
          <label htmlFor="demo-switch" className="py-2.5 font-medium">
            Demo
          </label>
          <Switch
            id="demo-switch"
            checked={demo}
            onCheckedChange={onDemoChange}
          />
        </div>
      </div>
    </header>
  )
}
