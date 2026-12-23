import {
  FullEmailSchema,
  InboxStateSchema,
  type ClassifiedEmail,
  type InboxState,
} from "@gmail-reader/shared";
import { createDemoInbox, getDemoText } from "@gmail-reader/shared/demo";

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

let demoCleared = false;

export async function loadInbox(key: string): Promise<InboxState> {
  if (demo) return demoCleared ? { ...createDemoInbox(), emails: [] } : createDemoInbox();
  return InboxStateSchema.parse(await ask("/api/emails", key));
}

// Hides these emails here and on the dashboard, not in Gmail. Returns what is left.
export async function clearEmails(emails: ClassifiedEmail[], key: string): Promise<InboxState> {
  if (demo) {
    demoCleared = true;
    return loadInbox(key);
  }
  const ids = emails.map((email) => email.id);
  return InboxStateSchema.parse(await ask("/api/emails/clear", key, { ids }));
}

export async function loadFullText(email: ClassifiedEmail, key: string): Promise<string> {
  if (demo) return getDemoText(email);
  return FullEmailSchema.parse(await ask(`/api/emails/${encodeURIComponent(email.id)}`, key)).text;
}
