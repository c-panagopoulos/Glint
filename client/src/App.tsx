import { lazy, Suspense } from "react"

// Two pages, so no router: / is the story, /today is for daily use. Each loads only its own code.
const Story = lazy(() => import("@/pages/story").then((m) => ({ default: m.Story })))
const Today = lazy(() => import("@/pages/today").then((m) => ({ default: m.Today })))

export default function App() {
  const path = window.location.pathname.replace(/\/+$/, "")
  return <Suspense>{path === "/today" ? <Today /> : <Story />}</Suspense>
}
