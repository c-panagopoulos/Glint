import { useState } from "react"

import { SAMPLE_EMAILS, SAMPLE_TASKS, type ImportantEmail, type Task } from "@/data/today"

interface TodayData {
  emails: ImportantEmail[]
  tasks: Task[]
}

const EMPTY: TodayData = { emails: [], tasks: [] }

/**
 * Everything the daily page needs. It holds sample data in memory:
 * replace the three functions and the first value with calls to your server.
 */
export function useToday() {
  const [data, setData] = useState<TodayData>({ emails: SAMPLE_EMAILS, tasks: SAMPLE_TASKS })
  const [cleared, setCleared] = useState<TodayData>()

  return {
    ...data,
    canUndo: cleared !== undefined,
    toggleTask(id: string) {
      setData((current) => ({
        ...current,
        tasks: current.tasks.map((task) => (task.id === id ? { ...task, done: !task.done } : task)),
      }))
    },
    clearAll() {
      setCleared(data)
      setData(EMPTY)
    },
    undoClear() {
      if (cleared) setData(cleared)
      setCleared(undefined)
    },
  }
}
