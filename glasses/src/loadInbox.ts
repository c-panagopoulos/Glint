import { InboxStateSchema, type InboxState } from "@gmail-reader/shared";
import { createDemoInbox } from "@gmail-reader/shared/demo";

// Empty during development: Vite passes /api on to the server.
const apiUrl: string = import.meta.env.VITE_API_URL ?? "";
const demo = new URLSearchParams(location.search).has("demo");

export async function loadInbox(): Promise<InboxState> {
  if (demo) return createDemoInbox();
  const response = await fetch(`${apiUrl}/api/emails`, { signal: AbortSignal.timeout(10_000) });
  if (!response.ok) throw new Error(`The server answered with ${response.status}`);
  return InboxStateSchema.parse(await response.json());
}
