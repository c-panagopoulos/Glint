import { useState } from "react";
import type { ClassifiedEmail } from "@gmail-reader/shared";
import { categoryLabels, senderName, timeAgo } from "./format.ts";

const pageSize = 4; // how many emails fit on the 576×288 display

// Shows how the inbox could look on Even Realities G2 glasses: one colour, one font size.
export function GlassesPreview({ emails }: { emails: ClassifiedEmail[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  // The list can change while we look at it, so we remember the email and not its position.
  const index = Math.max(0, emails.findIndex((email) => email.id === selectedId));
  const selected = emails[index];
  const isOpen = open && selected !== undefined && (selectedId === null || selected.id === selectedId);
  const pageStart = Math.floor(index / pageSize) * pageSize;

  function move(step: number) {
    const next = emails[index + step];
    if (next) setSelectedId(next.id);
  }

  function toggleOpen() {
    if (selected) setSelectedId(selected.id);
    setOpen(!isOpen);
  }

  return (
    <section className="glasses" aria-labelledby="glasses-title">
      <h2 id="glasses-title">On the glasses</h2>
      <div className="glasses-frame">
        <div className="glasses-screen">
          {!selected ? (
            <p className="glasses-empty">Nothing needs your attention</p>
          ) : isOpen ? (
            <>
              <p className="glasses-bar">
                <span>{categoryLabels[selected.classification.category]}</span>
                <span>{timeAgo(selected.receivedAt)}</span>
              </p>
              <p className="glasses-summary">{selected.classification.summary}</p>
              <p className="glasses-dim glasses-line">{senderName(selected.from)}</p>
              <p className="glasses-dim glasses-line">{selected.subject}</p>
            </>
          ) : (
            <>
              <p className="glasses-bar">
                <span>Inbox</span>
                <span>
                  {index + 1}/{emails.length}
                </span>
              </p>
              <ul>
                {emails.slice(pageStart, pageStart + pageSize).map((email) => (
                  <li key={email.id} className={email.id === selected.id ? "selected" : ""}>
                    <span className="glasses-line">
                      {email.classification.priority === "high" ? "! " : ""}
                      {categoryLabels[email.classification.category]}: {email.classification.summary}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
      <div className="glasses-controls">
        <button type="button" onClick={() => move(-1)} disabled={index === 0}>
          Previous
        </button>
        <button type="button" onClick={toggleOpen} disabled={!selected}>
          {isOpen ? "Back" : "Open"}
        </button>
        <button type="button" onClick={() => move(1)} disabled={index >= emails.length - 1}>
          Next
        </button>
      </div>
      <p className="glasses-note">
        A preview of the planned Even Realities G2 app, in the proportions of its 576×288 green
        display. Only high and medium emails appear here.
      </p>
    </section>
  );
}
