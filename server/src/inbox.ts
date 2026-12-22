import {
  ClassificationSchema,
  type ClassifiedEmail,
  type Email,
  type Priority,
} from "@gmail-reader/shared";
import type { Classifier } from "./classifier.ts";

const priorityOrder: Record<Priority, number> = { high: 0, medium: 1, low: 2 };

export async function classifyInbox(
  emails: Email[],
  classify: Classifier,
): Promise<ClassifiedEmail[]> {
  const results: ClassifiedEmail[] = [];

  // One at a time, so that a small local LLM is not flooded with requests.
  for (const email of emails) {
    // Types disappear at runtime, so Zod checks what the classifier really returned.
    const classification = ClassificationSchema.parse(await classify(email));
    results.push({ ...email, classification });
  }

  return sortInbox(results);
}

// Most important first; within the same priority, newest first.
export function sortInbox(emails: ClassifiedEmail[]): ClassifiedEmail[] {
  return [...emails].sort(
    (a, b) =>
      priorityOrder[a.classification.priority] -
        priorityOrder[b.classification.priority] ||
      Date.parse(b.receivedAt) - Date.parse(a.receivedAt),
  );
}
