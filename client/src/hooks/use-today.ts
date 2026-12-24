import type { InboxState, Todo } from "@gmail-reader/shared"
import { useEffect, useRef, useState } from "react"

import { inboxApi } from "@/lib/inbox-api"

const POLL_SECONDS = 15

export interface Task {
  id: string
  text: string
  done: boolean
}

/** Everything the daily page needs. It asks for the inbox again every few seconds. */
export function useToday() {
  const [inbox, setInbox] = useState<InboxState>()
  const [connectionFailed, setConnectionFailed] = useState(false)
  const [changeFailed, setChangeFailed] = useState(false)
  // The server sends only open to-dos. Those finished here stay visible until the page closes.
  const [done, setDone] = useState<Todo[]>([])
  const [clearedIds, setClearedIds] = useState<string[]>([])
  const changes = useRef(0)

  async function load() {
    const before = changes.current
    try {
      const next = await inboxApi.load()
      // An answer from before a change would bring the old list back for a moment.
      if (changes.current === before) setInbox(next)
      setConnectionFailed(false)
    } catch (error) {
      console.error(error)
      setConnectionFailed(true) // the last emails stay on the page
    }
  }

  useEffect(() => {
    void load()
    const timer = setInterval(load, POLL_SECONDS * 1000)
    return () => clearInterval(timer)
  }, [])

  /** Returns false when the server did not accept the change. */
  async function change(send: () => Promise<InboxState>) {
    changes.current++
    try {
      const next = await send()
      changes.current++
      setInbox(next)
      setChangeFailed(false)
      return true
    } catch (error) {
      console.error(error)
      setChangeFailed(true)
      return false
    }
  }

  const emails = (inbox?.emails ?? []).filter((email) => email.classification.priority !== "low")
  const open = inbox?.todos ?? []
  const finished = done.filter((todo) => !open.some((other) => other.emailId === todo.emailId))
  const tasks: Task[] = [
    ...open.map((todo) => ({ id: todo.emailId, text: todo.text, done: false })),
    ...finished.map((todo) => ({ id: todo.emailId, text: todo.text, done: true })),
  ]

  return {
    emails,
    tasks,
    loading: !inbox && !connectionFailed,
    /** The first check after the server started is not ready yet. */
    checking: inbox !== undefined && inbox.updatedAt === null && !inbox.error,
    unavailable: !inbox && connectionFailed,
    connectionFailed,
    changeFailed,
    problem: inbox?.error ?? undefined,
    canUndo: clearedIds.length > 0,

    retry: load,
    loadText: inboxApi.loadText,
    addTask: (emailId: string) => change(() => inboxApi.addTodo(emailId)),

    async toggleTask(id: string) {
      const todo = open.find((other) => other.emailId === id)
      if (!todo) return change(() => inboxApi.addTodo(id)) // it was done: open it again
      setDone((current) => [todo, ...current.filter((other) => other.emailId !== id)])
      return change(() => inboxApi.finishTodo(id))
    },

    /** Hides the emails of this page. Nothing changes in Gmail, and the to-dos stay. */
    async clearAll() {
      const ids = emails.map((email) => email.id)
      if (await change(() => inboxApi.clear(ids))) setClearedIds(ids)
    },

    async undoClear() {
      if (await change(() => inboxApi.restore(clearedIds))) setClearedIds([])
    },
  }
}
