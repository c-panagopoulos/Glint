/** Lets screen readers switch voice for Greek text. */
export function langOf(text: string) {
  return /[\u0370-\u03ff\u1f00-\u1fff]/.test(text) ? "el" : "en"
}

export function clockTime(iso: string) {
  return new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })
}

/** "at 10:19" today, "on Tue at 10:19" on another day. */
export function sentAt(iso: string) {
  const date = new Date(iso)
  if (date.toDateString() === new Date().toDateString()) return `at ${clockTime(iso)}`
  return `on ${date.toLocaleDateString("en-GB", { weekday: "short" })} at ${clockTime(iso)}`
}
