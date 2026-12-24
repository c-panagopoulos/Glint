import { getTextWidth } from "@evenrealities/pretext";
import type { ClassifiedEmail, Todo } from "@gmail-reader/shared";
import { categoryLabels, priorityLabels, senderName, timeAgo } from "@gmail-reader/shared/format";
import { cut, firstLines, oneLine, spread, wrap } from "./text.ts";

// Decides what the glasses show, as a list of areas. No Bluetooth and no SDK here.

const width = 576;
const height = 288;
const lineHeight = 27;
const textWidth = width - 8; // a little free space on the right

const bright = 4;
const dim = 2;

// One rectangle on the glasses: some text, text in a frame, or a thin line between two emails.
export type Area = {
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  content: string;
  brightness: number;
  kind: "text" | "frame" | "line";
};
export type Screen = Area[]; // the SDK allows up to 8

export const framePadding = 6; // between the frame and its text, on every side
export const frameBorder = 2;
const frameEdge = framePadding + frameBorder + 1; // too little space and the glasses show a scroll bar

const headerHeight = 28;
const touchX = 500;
export const rowsPerPage = 3;
const rowHeight = 85; // three lines of text and the line below them
const linesPerPage = 9; // of the full text of an email

// In front of what is selected. The other one is as wide, so nothing moves when it changes.
const mark = "> ";
const noMark = " ".repeat(Math.round(getTextWidth(mark) / getTextWidth(" ")));

function text(name: string, y: number, height: number, content: string, brightness = bright): Area {
  return { name, x: 0, y, width, height, content, brightness, kind: "text" };
}

function line(name: string, y: number): Area {
  return { name, x: 0, y, width, height: 2, content: "", brightness: bright, kind: "line" };
}

// Text in a rounded frame, which stands out from everything around it.
function frame(name: string, x: number, y: number, lines: string[]): Area {
  return {
    ...text(name, y, lines.length * lineHeight + 2 * frameEdge, lines.join("\n")),
    x,
    width: width - 2 * x,
    kind: "frame",
  };
}
const frameTextWidth = (x: number) => width - 2 * x - 2 * frameEdge - 8;

// The top row. The clock comes first, so it stays still when the title changes.
// The glasses move the text of the area that receives the touches on every swipe,
// so that is an empty area. It is as high as a line of text, or the first swipe is lost.
function header(title: string, now: number): Area[] {
  return topRow(cut(`${clockTime(now)}  ·  ${title}`, touchX - 16), dim);
}

function clockTime(now: number): string {
  return new Date(now).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

function topRow(content: string, brightness: number): Area[] {
  return [
    { ...text("header", 0, headerHeight, content, brightness), width: touchX - 8 },
    { ...text("touch", 0, headerHeight, ""), x: touchX, width: width - touchX },
    line("line0", headerHeight + 2),
  ];
}

// The two tabs of the first screen. `selected` means that the closed one is selected, and a
// tap opens it. Swiping up from the first row or down from the last one gets there.
export type Tab = "mail" | "todo";
export type Tabs = { open: Tab; selected: boolean; mail: string; todo: string; problem: string };

function tabsHeader({ open, selected, mail, todo, problem }: Tabs, now: number): Area[] {
  const tab = (name: Tab, label: string) => (name === open ? `[ ${label} ]` : label);
  const markAt = (name: Tab) => (selected && name !== open ? mark : noMark);
  const tabs = `${tab("mail", mail)}    | ${markAt("todo")}${tab("todo", todo)}`;
  const brightness = selected ? bright : dim;

  // The row is one area, because the display has no free one. Spaces move the tabs to the
  // middle. A problem needs that space, so then everything starts from the left.
  const start = clockTime(now);
  if (problem) return topRow(`${start}  ${markAt("mail")}${tabs}  ·  ${problem}`, brightness);
  const tabsX = (width - getTextWidth(tabs)) / 2 - getTextWidth(mark);
  const free = Math.max(1, Math.round((tabsX - getTextWidth(start)) / getTextWidth(" ")));
  return topRow(start + " ".repeat(free) + markAt("mail") + tabs, brightness);
}

// Shows the page with the row `index`, which is not selected while a tab is.
export function listScreen(tabs: Tabs, rows: string[][], index: number, now: number): Screen {
  const start = Math.floor(index / rowsPerPage) * rowsPerPage;
  const areas = tabsHeader(tabs, now);

  rows.slice(start, start + rowsPerPage).forEach((lines, row) => {
    const y = headerHeight + 5 + row * rowHeight;
    // In the middle between the two lines, also when the text is short.
    const textHeight = lines.length * lineHeight;
    const top = y + Math.floor((rowHeight - 3 - textHeight) / 2);
    const brightness = !tabs.selected && start + row === index ? bright : dim;

    areas.push(text(`row${row}`, top, textHeight, lines.join("\n"), brightness));
    // The last row ends at the edge of the display, and a line there would be area number 9.
    if (row < rowsPerPage - 1) areas.push(line(`line${row + 1}`, y + rowHeight - 3));
  });
  return areas;
}

export function emailRow(email: ClassifiedEmail, selected: boolean, now: number): string[] {
  const { priority, summary } = email.classification;
  const sender = `${selected ? "> " : ""}${senderName(email.from)}`;
  const label = priority === "high" ? " · Important" : "";
  return [
    spread(sender, timeAgo(email.receivedAt, now), textWidth, label),
    ...firstLines(wrap(oneLine(summary), textWidth), 2, textWidth),
  ];
}

export function todoRow(todo: Todo, selected: boolean, now: number): string[] {
  return [
    ...firstLines(wrap(oneLine(`${selected ? "> " : ""}${todo.text}`), textWidth), 2, textWidth),
    spread(senderName(todo.from), timeAgo(todo.addedAt, now), textWidth),
  ];
}

// The full text of an open email, split into pages. It is null while it is loading.
export function textPages(fullText: string | null): string[] {
  const lines = fullText === null ? ["Loading the full email..."] : wrap(fullText, textWidth);
  const pages: string[] = [];
  for (let i = 0; i < lines.length; i += linesPerPage) {
    pages.push(lines.slice(i, i + linesPerPage).join("\n"));
  }
  return pages;
}

const top = headerHeight + 5;

// Page 0 is the summary with the suggested to-do, then comes the full text.
export function emailScreen(
  email: ClassifiedEmail,
  pages: string[],
  page: number,
  todoStatus: string,
  now: number,
): Screen {
  const { category, priority, summary, reason, todo } = email.classification;
  const title = `${priorityLabels[priority]} · ${categoryLabels[category]}  ${page + 1}/${pages.length + 1}`;
  if (page > 0) return [...header(title, now), text("page", top, height - top, pages[page - 1] ?? "")];

  // The details stay at the bottom, away from the summary, and the to-do is between them.
  const detailsTop = height - 12 - 3 * lineHeight;
  const summaryLines = firstLines(wrap(oneLine(summary), textWidth), todo ? 3 : 5, textWidth);
  const summaryEnd = top + summaryLines.length * lineHeight;
  const areas = [
    ...header(title, now),
    text("summary", top, summaryEnd - top, summaryLines.join("\n")),
    text("details", detailsTop, 3 * lineHeight, [
      spread(senderName(email.from), timeAgo(email.receivedAt, now), textWidth),
      cut(email.subject, textWidth),
      cut(`Why: ${reason}`, textWidth),
    ].join("\n")),
  ];
  if (!todo) return areas;

  const free = detailsTop - summaryEnd;
  const fits = Math.min(3, Math.floor((free - 2 * frameEdge) / lineHeight));
  const x = 8;
  const lines = [
    spread("Recommended to-do", todoStatus, frameTextWidth(x)),
    ...firstLines(wrap(oneLine(todo), frameTextWidth(x)), fits - 1, frameTextWidth(x)),
  ];
  const frameHeight = lines.length * lineHeight + 2 * frameEdge;
  areas.push(frame("todo", x, summaryEnd + Math.floor((free - frameHeight) / 2), lines));
  return areas;
}

// One to-do in a frame, with two choices below it.
export function todoScreen(todo: Todo, doneSelected: boolean, position: string, now: number): Screen {
  const x = 32;
  const lines = firstLines(wrap(oneLine(todo.text), frameTextWidth(x)), 3, frameTextWidth(x));
  const card = frame("card", x, 54, lines);
  return [
    ...header(`To do ${position}`, now),
    card,
    centered("from", card.y + card.height + 8, `${senderName(todo.from)}: ${oneLine(todo.subject)}`, dim),
    ...choices("Back", "Mark as done", doneSelected),
  ];
}

// Two choices below each other, in the middle. The selected one is marked as in the list.
function choices(first: string, second: string, secondSelected: boolean): Area[] {
  const choice = (name: string, y: number, label: string, selected: boolean): Area => {
    const x = Math.floor((width - getTextWidth(label)) / 2 - getTextWidth(mark));
    return {
      ...text(name, y, lineHeight, (selected ? mark : noMark) + label, selected ? bright : dim),
      x,
      width: width - x,
    };
  };
  return [choice("first", 196, first, !secondSelected), choice("second", 232, second, secondSelected)];
}

// One line of text in the middle of the display.
function centered(name: string, y: number, content: string, brightness = bright): Area {
  const fitted = cut(content, textWidth);
  const x = Math.floor((width - getTextWidth(fitted)) / 2);
  return { ...text(name, y, lineHeight, fitted, brightness), x, width: width - x };
}

const middle = 132; // of the space below the header, for one line of text

// Without tabs only while there is nothing to switch to, e.g. before the first answer.
export function messageScreen(title: string, details: string, now: number, tabs?: Tabs): Screen {
  const areas = tabs ? tabsHeader(tabs, now) : header("GmailReader", now);
  areas.push(centered("message", details ? middle - 14 : middle, title));
  if (details) areas.push(centered("details", middle + 16, details, dim));
  return areas;
}

// The dots appear one after the other. They are a separate area, so the text stays still
// and only the dots travel over Bluetooth.
export function loadingScreen(title: string, frame: number, now: number, tabs?: Tabs): Screen {
  const message = centered("message", middle, `${title}...`);
  const dotsX = message.x + getTextWidth(title);
  return [
    ...(tabs ? tabsHeader(tabs, now) : header("GmailReader", now)),
    { ...message, content: title, width: dotsX - message.x },
    { ...message, name: "dots", x: dotsX, width: width - dotsX, content: ".".repeat(frame % 4) },
  ];
}

// Asks before clearing the list.
export function confirmScreen(count: number, clearSelected: boolean, now: number): Screen {
  return [
    ...header("Clear all", now),
    centered("question", 86, count === 1 ? "Clear 1 email?" : `Clear ${count} emails?`),
    centered("details", 116, count === 1 ? "It stays in Gmail" : "They stay in Gmail", dim),
    ...choices("Cancel", "Clear all", clearSelected),
  ];
}
