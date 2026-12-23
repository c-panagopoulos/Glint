import { InboxStateSchema, type InboxState } from "@gmail-reader/shared";
import { createDemoInbox } from "@gmail-reader/shared/demo";

// Empty when our server offers this page. The installed app has the server's address here.
const apiUrl: string = import.meta.env.VITE_API_URL ?? "";
const demo = new URLSearchParams(location.search).has("demo");

export const needsKey = apiUrl !== "" && !demo;

export class WrongKeyError extends Error {}

export async function loadInbox(key: string): Promise<InboxState> {
  if (demo) return createDemoInbox();
  const response = await fetch(`${apiUrl}/api/emails`, {
    headers: needsKey ? { Authorization: `Bearer ${key}` } : {},
    signal: AbortSignal.timeout(10_000),
  });
  if (response.status === 401) throw new WrongKeyError();
  if (!response.ok) throw new Error(`The server answered with ${response.status}`);
  return InboxStateSchema.parse(await response.json());
}
