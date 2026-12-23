import { useEffect, useState } from "react";
import { InboxStateSchema, type InboxState } from "@gmail-reader/shared";
import { createDemoInbox } from "./demoInbox.ts";

const pollSeconds = 15;

type Result = { inbox: InboxState | null; connectionError: string | null };

// Asks the server for the inbox every few seconds. In demo mode it never calls the server.
export function useInbox(demo: boolean): Result {
  const [result, setResult] = useState<Result>({ inbox: null, connectionError: null });

  useEffect(() => {
    if (demo) {
      setResult({ inbox: createDemoInbox(), connectionError: null });
      return;
    }

    setResult({ inbox: null, connectionError: null }); // do not leave demo emails on screen
    const controller = new AbortController();
    let timer: number | undefined;

    async function load() {
      try {
        const response = await fetch("/api/emails", { signal: controller.signal });
        if (!response.ok) throw new Error(`The server answered with ${response.status}`);
        const inbox = InboxStateSchema.parse(await response.json());
        if (!controller.signal.aborted) setResult({ inbox, connectionError: null });
      } catch (error) {
        if (controller.signal.aborted) return;
        console.error(error);
        // Keep the last emails on screen and only add the message.
        setResult((last) => ({ ...last, connectionError: "Cannot load the inbox from the server." }));
      }
      if (!controller.signal.aborted) timer = window.setTimeout(load, pollSeconds * 1000);
    }
    void load();

    // Runs when we switch to the demo or leave the page.
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [demo]);

  return result;
}
