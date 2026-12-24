import { createDemoApi } from "@gmail-reader/shared/demo"
import { createServerApi } from "@gmail-reader/shared/inbox-api"

/**
 * With invented emails the page never calls the server: with ?demo in the address,
 * and always in the public version of the website (VITE_DEMO=1).
 */
const demo = import.meta.env.VITE_DEMO === "1" || new URLSearchParams(location.search).has("demo")

export const inboxApi = demo
  ? createDemoApi()
  : createServerApi(async (path, body) => {
      const response = await fetch(path, {
        method: body ? "POST" : "GET",
        headers: body && { "Content-Type": "application/json" },
        body: body && JSON.stringify(body),
        signal: AbortSignal.timeout(20_000),
      })
      if (!response.ok) throw new Error(`The server answered with ${response.status}`)
      return response.json()
    })
