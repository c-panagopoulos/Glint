import {
  FullEmailSchema,
  InboxStateSchema,
  type ClassifiedEmail,
  type InboxState,
  type Todo,
} from "@gmail-reader/shared";
import { createDemoInbox, getDemoText, toTodo } from "@gmail-reader/shared/demo";

// Empty when our server offers this page. The installed app has the server's address here.
const apiUrl: string = import.meta.env.VITE_API_URL ?? "";
const demo = new URLSearchParams(location.search).has("demo");

export const needsKey = apiUrl !== "" && !demo;

export class WrongKeyError extends Error {}

// With a body it is a POST, otherwise a GET.
async function ask(path: string, key: string, body?: object): Promise<unknown> {
  const response = await fetch(`${apiUrl}${path}`, {
    method: body ? "POST" : "GET",
    headers: {
      ...(needsKey && { Authorization: `Bearer ${key}` }),
      ...(body && { "Content-Type": "application/json" }),
    },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(10_000),
  });
  if (response.status === 401) throw new WrongKeyError();
  if (!response.ok) throw new Error(`The server answered with ${response.status}`);
  return response.json();
}

// In the demo the changes live only here, until the page is loaded again.
const demoInbox = createDemoInbox();

export async function loadInbox(key: string): Promise<InboxState> {
  if (demo) return demoInbox;
  return InboxStateSchema.parse(await ask("/api/emails", key));
}

// Hides these emails here and on the dashboard, not in Gmail. Returns what is left.
export async function clearEmails(emails: ClassifiedEmail[], key: string): Promise<InboxState> {
  if (demo) {
    demoInbox.emails = demoInbox.emails.filter((email) => !emails.includes(email));
    return demoInbox;
  }
  const ids = emails.map((email) => email.id);
  return InboxStateSchema.parse(await ask("/api/emails/clear", key, { ids }));
}

// Puts the suggestion of this email in the to-do list.
export async function addTodo(email: ClassifiedEmail, key: string): Promise<InboxState> {
  if (demo) {
    demoInbox.todos = [toTodo(email), ...demoInbox.todos];
    return demoInbox;
  }
  return InboxStateSchema.parse(await ask("/api/todos", key, { emailId: email.id }));
}

export async function finishTodo(todo: Todo, key: string): Promise<InboxState> {
  if (demo) {
    demoInbox.todos = demoInbox.todos.filter((other) => other.emailId !== todo.emailId);
    return demoInbox;
  }
  return InboxStateSchema.parse(await ask("/api/todos/done", key, { emailId: todo.emailId }));
}

export async function loadFullText(email: ClassifiedEmail, key: string): Promise<string> {
  if (demo) return getDemoText(email);
  return FullEmailSchema.parse(await ask(`/api/emails/${encodeURIComponent(email.id)}`, key)).text;
}
