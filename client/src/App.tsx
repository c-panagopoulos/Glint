import { useState } from "react";
import { CategorySchema, type Category, type ClassifiedEmail } from "@gmail-reader/shared";
import { EmailCard } from "./EmailCard.tsx";
import { categoryLabels, timeAgo } from "./format.ts";
import { GlassesPreview } from "./GlassesPreview.tsx";
import { useInbox } from "./useInbox.ts";

export function App() {
  // The demo is part of the address (?demo), so a link can open it directly.
  const [demo, setDemo] = useState(() => new URLSearchParams(location.search).has("demo"));
  const [filter, setFilter] = useState<Category | null>(null);
  const { inbox, connectionError } = useInbox(demo);

  function switchDemo(on: boolean) {
    history.replaceState(null, "", on ? "?demo" : location.pathname);
    setFilter(null);
    setDemo(on);
  }

  const emails = inbox?.emails ?? [];
  const important = emails.filter((email) => email.classification.priority !== "low");
  const error = connectionError ?? inbox?.error;

  return (
    <div className="page">
      <header>
        <div>
          <h1>GmailReader</h1>
          <p className="status">
            {demo
              ? "Demo with invented emails"
              : inbox?.updatedAt
                ? `Last check: ${timeAgo(inbox.updatedAt)}${inbox.refreshing ? ", checking now" : ""}`
                : inbox?.refreshing
                  ? "First check in progress"
                  : "Not checked yet"}
          </p>
        </div>
        <label className="demo-switch">
          <input type="checkbox" checked={demo} onChange={(event) => switchDemo(event.target.checked)} />
          Demo
        </label>
      </header>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <div className="columns">
        <GlassesPreview key={String(demo)} emails={important} />
        <main>
          {inbox === null ? (
            !error && <p className="empty">Loading the inbox…</p>
          ) : (
            <>
              <CategoryFilter emails={emails} selected={filter} onSelect={setFilter} />
              <Inbox emails={emails} filter={filter} />
            </>
          )}
        </main>
      </div>
    </div>
  );
}

type FilterProps = {
  emails: ClassifiedEmail[];
  selected: Category | null;
  onSelect: (category: Category | null) => void;
};

function CategoryFilter({ emails, selected, onSelect }: FilterProps) {
  const count = (category: Category) =>
    emails.filter((email) => email.classification.category === category).length;
  // Only the categories that have emails, plus the selected one so it can be turned off.
  const visible = CategorySchema.options.filter((c) => count(c) > 0 || c === selected);

  return (
    <div className="filters" role="group" aria-label="Filter by category">
      <button type="button" aria-pressed={selected === null} onClick={() => onSelect(null)}>
        All <span>{emails.length}</span>
      </button>
      {visible.map((category) => (
        <button
          key={category}
          type="button"
          aria-pressed={selected === category}
          onClick={() => onSelect(category)}
        >
          {categoryLabels[category]} <span>{count(category)}</span>
        </button>
      ))}
    </div>
  );
}

function Inbox({ emails, filter }: { emails: ClassifiedEmail[]; filter: Category | null }) {
  if (filter !== null) {
    const matching = emails.filter((email) => email.classification.category === filter);
    return matching.length > 0 ? (
      <EmailList emails={matching} />
    ) : (
      <p className="empty">No emails in this category.</p>
    );
  }

  const important = emails.filter((email) => email.classification.priority !== "low");
  const low = emails.filter((email) => email.classification.priority === "low");

  return (
    <>
      {important.length > 0 ? (
        <EmailList emails={important} />
      ) : (
        <p className="empty">Nothing needs your attention.</p>
      )}
      {low.length > 0 && (
        <details>
          <summary>Everything else ({low.length})</summary>
          <EmailList emails={low} />
        </details>
      )}
    </>
  );
}

function EmailList({ emails }: { emails: ClassifiedEmail[] }) {
  return (
    <ul className="emails">
      {emails.map((email) => (
        <EmailCard key={email.id} email={email} />
      ))}
    </ul>
  );
}
