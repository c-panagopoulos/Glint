import type { ClassifiedEmail, Email } from "@gmail-reader/shared";
import type { Classifier } from "./classifier.ts";
import { classifyInbox, sortInbox } from "./inbox.ts";

// What the API returns right away, while classification runs in the background.
export type InboxState = {
  emails: ClassifiedEmail[];
  refreshing: boolean;
  updatedAt: string | null;
  error: string | null;
};

const state: InboxState = { emails: [], refreshing: false, updatedAt: null, error: null };

// Emails we already classified, by id, so the slow LLM sees each email only once.
// Kept in memory for now: a restart forgets them. Postgres will replace this.
const classified = new Map<string, ClassifiedEmail>();

export function getInboxState(): InboxState {
  return state;
}

export async function refreshInbox(
  loadEmails: () => Promise<Email[]>,
  classify: Classifier,
): Promise<void> {
  if (state.refreshing) return; // one refresh at a time
  state.refreshing = true;

  try {
    const emails = await loadEmails();
    const newEmails = emails.filter((email) => !classified.has(email.id));

    for (const email of await classifyInbox(newEmails, classify)) {
      classified.set(email.id, email);
    }

    // Show only the emails that are still in the latest list.
    state.emails = sortInbox(emails.map((email) => classified.get(email.id)!));
    state.updatedAt = new Date().toISOString();
    state.error = null;
  } catch (error) {
    // Keep the last good list and report what went wrong.
    state.error = error instanceof Error ? error.message : String(error);
    console.error(error);
  } finally {
    state.refreshing = false;
  }
}
