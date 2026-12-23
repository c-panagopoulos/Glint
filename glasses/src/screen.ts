import { getTextWidth, pxTruncate } from "@evenrealities/pretext";
import type { ClassifiedEmail } from "@gmail-reader/shared";
import { categoryLabels, priorityLabels, senderName, timeAgo } from "@gmail-reader/shared/format";

// Decides what the glasses show. Only text in, text out: no Bluetooth and no SDK here.

export const display = { width: 576, height: 288, lineHeight: 27 };
export const markerWidth = 24; // the narrow column on the left with the ">"
const textWidth = display.width - markerWidth - 4;
const rowsPerPage = 8;

export type Screen = {
  header: string;
  marker: string; // separate from the body, so moving the ">" sends only a few characters
  body: string;
};

export function listScreen(emails: ClassifiedEmail[], index: number, note: string): Screen {
  const start = Math.floor(index / rowsPerPage) * rowsPerPage;
  const page = emails.slice(start, start + rowsPerPage);

  return {
    header: spread(note || "Inbox", `${index + 1}/${emails.length}`),
    marker: page.map((_, row) => (start + row === index ? ">" : "")).join("\n"),
    body: page
      .map(({ classification: { priority, summary } }) =>
        fit(priority === "high" ? `! ${summary}` : summary),
      )
      .join("\n"),
  };
}

export function emailScreen(
  emails: ClassifiedEmail[],
  index: number,
  email: ClassifiedEmail,
  now: number,
): Screen {
  const { category, priority, summary, reason } = email.classification;
  return {
    header: spread(
      `${priorityLabels[priority]} · ${categoryLabels[category]}`,
      `${timeAgo(email.receivedAt, now)}  ${index + 1}/${emails.length}`,
    ),
    marker: "",
    body: [
      oneLine(summary), // the only text that may wrap to more lines
      "",
      fit(senderName(email.from)),
      fit(email.subject),
      fit(`Why: ${reason}`),
    ].join("\n"),
  };
}

export function messageScreen(title: string, text = ""): Screen {
  return { header: "GmailReader", marker: "", body: `${title}\n${text}` };
}

// A line break inside an email subject would push everything below it down.
function oneLine(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

function fit(text: string): string {
  return pxTruncate(oneLine(text), textWidth);
}

// Puts one text on the left and one on the right, with spaces between them.
function spread(left: string, right: string): string {
  const free = display.width - 8 - getTextWidth(left) - getTextWidth(right);
  return left + " ".repeat(Math.max(1, Math.floor(free / getTextWidth(" ")))) + right;
}
