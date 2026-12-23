import { useState } from "react";
import type { InboxState } from "@gmail-reader/shared";
import { AppHeader } from "@/components/app-header";
import { CategoryNav } from "@/components/category-nav";
import { EmailGroup, EmailListSkeleton, EverythingElse } from "@/components/email-list";
import { GlassesStage } from "@/components/glasses-stage";
import { Intro } from "@/components/intro";
import { ServerError } from "@/components/server-error";
import { useInbox } from "@/hooks/use-inbox";
import { timeAgo, toEmail, type CategoryFilter } from "@/lib/inbox";

export function App() {
  // The demo is part of the address (?demo), so a link can open it directly.
  const [demo, setDemo] = useState(() => new URLSearchParams(location.search).has("demo"));
  const [filter, setFilter] = useState<CategoryFilter>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const { inbox, connectionFailed, retry } = useInbox(demo);
  const now = Date.now(); // the inbox reloads every few seconds, so this stays fresh

  function switchDemo(on: boolean) {
    history.replaceState(null, "", on ? "?demo" : location.pathname);
    setDemo(on);
    setFilter("all");
    setSelectedId(null);
    setOpen(false);
  }

  const emails = (inbox?.emails ?? []).map(toEmail);
  const important = emails.filter((email) => email.priority !== "low");

  // New emails move the others, so we remember which email is selected, not its position.
  const foundIndex = important.findIndex((email) => email.id === selectedId);
  const index = Math.max(0, foundIndex);

  // A category can become empty after a refresh: go back to all of them.
  const activeFilter = emails.some((email) => email.category === filter) ? filter : "all";
  const visible = emails.filter((email) => activeFilter === "all" || email.category === activeFilter);
  const byPriority = (priority: string) => visible.filter((email) => email.priority === priority);

  const { title, text, glasses } = describe(inbox, connectionFailed, important.length, demo);

  return (
    <>
      <AppHeader status={statusText(inbox, connectionFailed, demo, now)} demo={demo} onDemoChange={switchDemo} />
      <main className="pb-16">
        <Intro title={title} text={text} />
        <div className="wrap grid gap-6 lg:gap-8">
          <GlassesStage
            emails={important}
            index={index}
            // If the open email disappears, do not open another one in its place.
            open={open && foundIndex !== -1}
            message={glasses}
            onIndexChange={(next) => setSelectedId(important[next]?.id ?? null)}
            onOpenChange={(next) => {
              setSelectedId(important[index]?.id ?? null);
              setOpen(next);
            }}
          />

          {connectionFailed && (
            <ServerError
              title="Check that the server is running"
              text="Start it on your computer, then try again. The demo works without a server."
              onRetry={retry}
              onOpenDemo={() => switchDemo(true)}
            />
          )}
          {!connectionFailed && inbox?.error && (
            <ServerError title="The last check had a problem" text={inbox.error} />
          )}

          {inbox === null
            ? !connectionFailed && <EmailListSkeleton />
            : emails.length > 0 && (
                <div className="grid gap-5 lg:flex lg:items-start lg:gap-8">
                  <CategoryNav emails={emails} value={activeFilter} onChange={setFilter} />
                  <div className="grid min-w-0 flex-1 gap-6">
                    <EmailGroup priority="high" emails={byPriority("high")} now={now} onGlassesId={important[index]?.id} />
                    <EmailGroup priority="medium" emails={byPriority("medium")} now={now} onGlassesId={important[index]?.id} />
                    {activeFilter === "all" ? (
                      <EverythingElse emails={byPriority("low")} now={now} />
                    ) : (
                      <EmailGroup priority="low" emails={byPriority("low")} now={now} />
                    )}
                  </div>
                </div>
              )}
        </div>
      </main>
    </>
  );
}

function statusText(inbox: InboxState | null, connectionFailed: boolean, demo: boolean, now: number): string {
  if (demo) return "Demo with invented emails";
  if (connectionFailed) return "No connection to the server";
  if (inbox?.updatedAt) return `Last check ${timeAgo(inbox.updatedAt, now)}`;
  return "Checking now";
}

// The big title, the text next to it, and what the glasses show when they have no emails.
function describe(
  inbox: InboxState | null,
  connectionFailed: boolean,
  importantCount: number,
  demo: boolean,
): { title: string; text: string; glasses: [string, string] } {
  if (inbox === null && connectionFailed) {
    return {
      title: "Your inbox could not be checked",
      text: "The GmailReader server did not answer, so there is nothing new to show.",
      glasses: ["No connection to the server", "Trying again"],
    };
  }

  const firstCheck = inbox !== null && inbox.updatedAt === null && !inbox.error;
  if (inbox === null || (firstCheck && inbox.emails.length === 0)) {
    return {
      title: "Reading your inbox",
      text: "The language model is judging each new email on my own computer. The list appears as it goes.",
      glasses: ["Checking emails", "Please wait"],
    };
  }

  // After a failed check we cannot promise that nothing important is waiting.
  if (inbox.error && importantCount === 0) {
    return {
      title: "Some emails could not be checked",
      text: "Something important may be missing from this list until the problem is solved.",
      glasses: ["Last check had a problem", "See the dashboard"],
    };
  }

  const total = inbox.emails.length;
  const about =
    "A language model on my own computer reads my Gmail inbox and picks the emails that matter. Only those are meant for my smart glasses.";
  return {
    title:
      importantCount === 0
        ? "Nothing needs your attention"
        : `${importantCount} of ${total} emails ${importantCount === 1 ? "matters" : "matter"}`,
    text: demo ? `${about} The emails in this demo are invented.` : about,
    glasses: ["Nothing needs your attention", "New important emails appear here"],
  };
}
