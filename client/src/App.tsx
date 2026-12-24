import { Story } from "@/pages/story"
import { Today } from "@/pages/today"

/** Two pages, so no router: / is the story, /today is for daily use. */
export default function App() {
  const path = window.location.pathname.replace(/\/+$/, "")
  return path === "/today" ? <Today /> : <Story />
}
