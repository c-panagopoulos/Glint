import { useEffect, useState } from "react";
import { InboxStateSchema, type InboxState } from "@gmail-reader/shared";
import { createDemoInbox } from "@gmail-reader/shared/demo";

const pollSeconds = 15;

type Result = {
  demo: boolean; // which mode this result belongs to
  inbox: InboxState | null;
  connectionFailed: boolean;
};

// Asks the server for the inbox every few seconds. In demo mode it never calls the server.
export function useInbox(demo: boolean) {
  const [result, setResult] = useState<Result>({ demo, inbox: null, connectionFailed: false });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (demo) {
      setResult({ demo, inbox: createDemoInbox(), connectionFailed: false });
      return;
    }

    const controller = new AbortController();
    let timer: number | undefined;

    async function load() {
      try {
        const response = await fetch("/api/emails", { signal: controller.signal });
        if (!response.ok) throw new Error(`The server answered with ${response.status}`);
        const inbox = InboxStateSchema.parse(await response.json());
        if (!controller.signal.aborted) setResult({ demo, inbox, connectionFailed: false });
      } catch (error) {
        if (controller.signal.aborted) return;
        console.error(error);
        // Keep the last real emails on screen, but never the demo ones.
        setResult((last) => ({
          demo,
          inbox: last.demo === demo ? last.inbox : null,
          connectionFailed: true,
        }));
      }
      if (!controller.signal.aborted) timer = window.setTimeout(load, pollSeconds * 1000);
    }
    void load();

    // Runs when we switch to the demo, try again or leave the page.
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [demo, attempt]);

  // Right after a switch, the result still belongs to the other mode: show "loading" instead.
  const current = result.demo === demo;
  return {
    inbox: current ? result.inbox : null,
    connectionFailed: current && result.connectionFailed,
    retry: () => setAttempt((n) => n + 1),
  };
}
