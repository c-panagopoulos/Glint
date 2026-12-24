import { createDemoApi } from "@gmail-reader/shared/demo";
import { createServerApi, type InboxApi } from "@gmail-reader/shared/inbox-api";
import { WrongKeyError } from "./app.ts";

// Empty when our server offers this page. The installed app has the server's address here.
const apiUrl: string = import.meta.env.VITE_API_URL ?? "";
const demo = new URLSearchParams(location.search).has("demo");

export const needsKey = apiUrl !== "" && !demo;

// `getKey` and not the key itself, because the key can be typed later.
export function createInboxApi(getKey: () => string): InboxApi {
  if (demo) return createDemoApi();

  return createServerApi(async (path, body) => {
    if (needsKey && !getKey()) throw new WrongKeyError();
    const response = await fetch(`${apiUrl}${path}`, {
      method: body ? "POST" : "GET",
      headers: {
        ...(needsKey && { Authorization: `Bearer ${getKey()}` }),
        ...(body && { "Content-Type": "application/json" }),
      },
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
    });
    if (response.status === 401) throw new WrongKeyError();
    if (!response.ok) throw new Error(`The server answered with ${response.status}`);
    return response.json();
  });
}
