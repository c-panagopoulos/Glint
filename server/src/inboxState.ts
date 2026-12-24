import { ClassificationSchema, type ClassifiedEmail, type InboxState } from "@gmail-reader/shared";
import type { Classifier } from "./classifier.ts";
import type { EmailSource } from "./emailSource.ts";
import {
  addTodo,
  findClassified,
  findCleared,
  findTodos,
  findToNotify,
  finishTodo,
  markCleared,
  markNotified,
  saveClassified,
  unmarkCleared,
} from "./emailStore.ts";
import { sortInbox } from "./inbox.ts";
import { chooseUrgency, notificationsOn, sendNotification } from "./notify.ts";

// What the API returns right away, while classification runs in the background.
const state: InboxState = {
  emails: [],
  todos: [],
  refreshing: false,
  updatedAt: null,
  error: null,
};

// Emails that failed, and when to try them again. Without the wait, one broken email
// would keep the slow LLM busy at every refresh.
const retryDelay = 15 * 60_000;
const failed = new Map<string, { retryAt: number; message: string }>();

// Also in memory, because the user can clear emails while a refresh is running.
const cleared = new Set<string>();

export function getInboxState(): InboxState {
  return state;
}

function show(emails: ClassifiedEmail[]) {
  state.emails = sortInbox(emails.filter((email) => !cleared.has(email.id)));
}

export async function clearEmails(ids: string[]): Promise<void> {
  await markCleared(ids);
  for (const id of ids) cleared.add(id);
  show(state.emails);
}

// The undo of clearEmails.
export async function restoreEmails(ids: string[]): Promise<void> {
  await unmarkCleared(ids);
  const restored = await findClassified(ids);
  for (const id of ids) cleared.delete(id);
  const others = state.emails.filter((email) => !ids.includes(email.id));
  show([...others, ...restored]);
}

// False when the email has nothing to add.
export async function acceptTodo(emailId: string): Promise<boolean> {
  const added = await addTodo(emailId);
  state.todos = await findTodos();
  return added;
}

export async function completeTodo(emailId: string): Promise<void> {
  await finishTodo(emailId);
  state.todos = await findTodos();
}

export async function refreshInbox(
  source: EmailSource,
  classify: Classifier,
  model: string,
): Promise<void> {
  if (state.refreshing) return; // one refresh at a time
  state.refreshing = true;

  try {
    state.todos = await findTodos(); // first, so they appear even when Gmail does not answer
    const ids = await source.listIds();
    const emails = await findClassified(ids);
    for (const id of await findCleared(ids)) cleared.add(id);
    show(emails); // what we already know is visible at once

    const known = new Set(emails.map((email) => email.id));
    // One at a time, so that a small local LLM is not flooded with requests.
    for (const id of ids) {
      if (known.has(id) || (failed.get(id)?.retryAt ?? 0) > Date.now()) continue;

      try {
        const email = await source.getEmail(id);
        // Types disappear at runtime, so Zod checks what the classifier really returned.
        const classification = ClassificationSchema.parse(await classify(email));
        const needsNotification =
          notificationsOn && !source.isDemo && chooseUrgency(classification) !== null;
        emails.push(await saveClassified(email, classification, model, needsNotification));
        show(emails);
        failed.delete(id);
        await notifyWaiting(); // at once, without waiting for the rest of the emails
      } catch (error) {
        // One bad email must not stop the others.
        failed.set(id, { retryAt: Date.now() + retryDelay, message: toMessage(error) });
        console.error(`Email ${id} failed:`, error);
      }
    }

    await notifyWaiting(); // the ones that could not be sent earlier

    // Forget failures of emails that are no longer in the list.
    for (const id of failed.keys()) if (!ids.includes(id)) failed.delete(id);

    state.updatedAt = new Date().toISOString();
    const [firstFailure] = failed.values();
    state.error = firstFailure
      ? `${failed.size} email(s) could not be classified: ${firstFailure.message}`
      : null;
  } catch (error) {
    // Gmail or the database is unavailable: keep the last good list and say what went wrong.
    state.error = toMessage(error);
    console.error(error);
  } finally {
    state.refreshing = false;
  }
}

// The database remembers what is still to be sent, so a restart or a phone server that is
// down neither loses a notification nor sends it twice.
async function notifyWaiting(): Promise<void> {
  if (!notificationsOn) return;
  try {
    for (const email of await findToNotify()) {
      const urgency = chooseUrgency(email.classification);
      if (urgency) await sendNotification(email, urgency);
      await markNotified(email.id);
    }
  } catch (error) {
    // The inbox itself is fine: try again at the next refresh.
    console.error("Notification failed:", toMessage(error));
  }
}

function toMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
