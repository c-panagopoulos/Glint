export interface ImportantEmail {
  id: string
  sender: string
  /** ISO 8601 date and time. */
  receivedAt: string
  /** Written by the model. */
  summary: string
  /** Written by the sender: the subject, or the first lines. */
  excerpt: string
}

export interface Task {
  id: string
  text: string
  done: boolean
}

function todayAt(hours: number, minutes: number) {
  const date = new Date()
  date.setHours(hours, minutes, 0, 0)
  return date.toISOString()
}

/** Invented examples. */
export const SAMPLE_EMAILS: ImportantEmail[] = [
  {
    id: "key",
    sender: "Example Cloud",
    receivedAt: todayAt(10, 19),
    summary: 'The API key "home-server" expires in 3 days. Create a new one.',
    excerpt: "Your API key expires in 3 days. Requests that use it will stop working.",
  },
  {
    id: "interview",
    sender: "Maria, Example Studio",
    receivedAt: todayAt(8, 40),
    summary: "Maria wants to know if you can join the interview tomorrow at 11:00.",
    excerpt: "Interview tomorrow at 11:00. Please let me know if you can join.",
  },
  {
    id: "parcel",
    sender: "Example Courier",
    receivedAt: todayAt(7, 52),
    summary: "Το δέμα σου είναι στο locker έως την Τετάρτη.",
    excerpt: "Το δέμα σας έφτασε. Μπορείτε να το παραλάβετε έως την Τετάρτη.",
  },
]

export const SAMPLE_TASKS: Task[] = [
  { id: "key", text: "Create a new API key", done: false },
  { id: "maria", text: "Answer Maria", done: false },
  { id: "parcel", text: "Παραλαβή δέματος", done: false },
  { id: "coffee", text: "Buy coffee", done: true },
]
