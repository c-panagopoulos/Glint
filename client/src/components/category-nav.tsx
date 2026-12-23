import { List } from "lucide-react"

import { Button } from "@/components/ui/button"
import { CATEGORIES, type CategoryFilter, type Email } from "@/lib/inbox"

interface CategoryNavProps {
  emails: Email[]
  value: CategoryFilter
  onChange: (value: CategoryFilter) => void
}

/** A side menu on desktop, a scrolling row on a phone. */
export function CategoryNav({ emails, value, onChange }: CategoryNavProps) {
  const items = [
    { id: "all" as const, label: "All", icon: List, count: emails.length },
    ...CATEGORIES.map((category) => ({
      ...category,
      count: emails.filter((email) => email.category === category.id).length,
    })).filter((item) => item.count > 0),
  ]

  return (
    <div
      role="group"
      aria-label="Filter by category"
      className="-mx-4 flex gap-1.5 overflow-x-auto px-4 py-1 [scrollbar-width:none] md:-mx-8 md:px-8 lg:sticky lg:top-6 lg:mx-0 lg:w-52 lg:shrink-0 lg:flex-col lg:gap-0.5 lg:overflow-visible lg:p-0"
    >
      {items.map(({ id, label, icon: Icon, count }) => (
        <Button
          key={id}
          variant="ghost"
          aria-pressed={id === value}
          onClick={() => onChange(id)}
          className="border border-border bg-card px-3 aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground lg:h-10 lg:justify-start lg:border-transparent lg:bg-transparent lg:hover:bg-accent lg:aria-pressed:border-transparent lg:aria-pressed:bg-secondary lg:aria-pressed:font-semibold lg:aria-pressed:text-foreground"
        >
          <Icon aria-hidden="true" />
          {label}
          <span className="text-[13px] tabular-nums lg:ml-auto">{count}</span>
        </Button>
      ))}
    </div>
  )
}
