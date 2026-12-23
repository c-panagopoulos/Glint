import type { ClassifiedEmail, Priority } from "@gmail-reader/shared";

const priorityOrder: Record<Priority, number> = { high: 0, medium: 1, low: 2 };

// Most important first; within the same priority, newest first.
export function sortInbox(emails: ClassifiedEmail[]): ClassifiedEmail[] {
  return [...emails].sort(
    (a, b) =>
      priorityOrder[a.classification.priority] -
        priorityOrder[b.classification.priority] ||
      Date.parse(b.receivedAt) - Date.parse(a.receivedAt),
  );
}
