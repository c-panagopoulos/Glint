import type { ClassifiedEmail } from "@gmail-reader/shared";
import { categoryLabels, priorityLabels, senderName, timeAgo } from "@gmail-reader/shared/format";
import { cut, firstLines, oneLine, spread, wrap } from "./text.ts";

// Decides what the glasses show, as a list of areas. No Bluetooth and no SDK here.

const width = 576;
const height = 288;
const lineHeight = 27;
const textWidth = width - 8; // a little free space on the right

const bright = 4;
const dim = 2;

// One rectangle on the glasses: some text, or a thin line that separates two emails.
export type Area = {
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  content: string;
  brightness: number;
  isLine: boolean;
};
export type Screen = Area[]; // the SDK allows up to 8

const headerHeight = 28;
const touchX = 500;
const emailsPerPage = 3;
const emailHeight = 85; // three lines of text and the line below them
const linesPerPage = 9; // below the header, when one email is open

function text(name: string, y: number, height: number, content: string, brightness = bright): Area {
  return { name, x: 0, y, width, height, content, brightness, isLine: false };
}

function line(name: string, y: number): Area {
  return { name, x: 0, y, width, height: 2, content: "", brightness: bright, isLine: true };
}

// The top row. The clock comes first, so it stays still when the title changes.
// The glasses move the text of the area that receives the touches on every swipe,
// so that is an empty area. It is as high as a line of text, or the first swipe is lost.
function header(title: string, now: number): Area[] {
  const clock = new Date(now).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  const content = cut(`${clock}  ·  ${title}`, touchX - 16);
  return [
    { ...text("header", 0, headerHeight, content, dim), width: touchX - 8 },
    { ...text("touch", 0, headerHeight, ""), x: touchX, width: width - touchX },
    line("line0", headerHeight + 2),
  ];
}

export function listScreen(
  emails: ClassifiedEmail[],
  index: number,
  problem: string,
  now: number,
): Screen {
  const start = Math.floor(index / emailsPerPage) * emailsPerPage;
  const position = `${index + 1}/${emails.length}`;
  const areas = header(problem ? `${problem}  ${position}` : `Inbox ${position}`, now);

  emails.slice(start, start + emailsPerPage).forEach((email, row) => {
    const { priority, summary } = email.classification;
    const selected = start + row === index;
    const y = headerHeight + 5 + row * emailHeight;
    const sender = `${selected ? "> " : ""}${senderName(email.from)}`;
    const label = priority === "high" ? " · Important" : "";
    const lines = [
      spread(sender, timeAgo(email.receivedAt, now), textWidth, label),
      ...firstLines(wrap(oneLine(summary), textWidth), 2, textWidth),
    ];
    // In the middle between the two lines, also when the summary is short.
    const textHeight = lines.length * lineHeight;
    const top = y + Math.floor((emailHeight - 3 - textHeight) / 2);

    areas.push(text(`email${row}`, top, textHeight, lines.join("\n"), selected ? bright : dim));
    // The last email ends at the edge of the display, and a line there would be area number 9.
    if (row < emailsPerPage - 1) areas.push(line(`line${row + 1}`, y + emailHeight - 3));
  });
  return areas;
}

// The pages of an open email: first the summary, then the full text.
// fullText is null while it is loading.
export function emailPages(email: ClassifiedEmail, fullText: string | null, now: number): string[] {
  const { summary, reason } = email.classification;
  const top = firstLines(wrap(oneLine(summary), textWidth), 5, textWidth);
  const bottom = [
    spread(senderName(email.from), timeAgo(email.receivedAt, now), textWidth),
    ...firstLines(wrap(oneLine(email.subject), textWidth), 1, textWidth),
    ...firstLines(wrap(oneLine(`Why: ${reason}`), textWidth), 1, textWidth),
  ];
  // Empty lines push the details to the bottom of the display, away from the summary.
  const space = Array<string>(linesPerPage - top.length - bottom.length).fill("");
  const first = [...top, ...space, ...bottom];

  const lines = fullText === null ? ["Loading the full email..."] : wrap(fullText, textWidth);
  const pages = [first.join("\n")];
  for (let i = 0; i < lines.length; i += linesPerPage) {
    pages.push(lines.slice(i, i + linesPerPage).join("\n"));
  }
  return pages;
}

export function emailScreen(email: ClassifiedEmail, pages: string[], page: number, now: number): Screen {
  const { category, priority } = email.classification;
  return [
    ...header(`${priorityLabels[priority]} · ${categoryLabels[category]}  ${page + 1}/${pages.length}`, now),
    text("page", headerHeight + 5, height - headerHeight - 5, pages[page] ?? ""),
  ];
}

export function messageScreen(title: string, details: string, now: number): Screen {
  return [
    ...header("GmailReader", now),
    text("page", headerHeight + 5, height - headerHeight - 5, `${title}\n${details}`),
  ];
}
