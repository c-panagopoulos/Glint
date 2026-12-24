import { getTextWidth, pxTruncate } from "@evenrealities/pretext";

export { getTextWidth };

// Text helpers that know how wide each letter is on the glasses.

// Any spaces and line breaks become one space, so a subject always stays on one line.
export function oneLine(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

export function cut(text: string, width: number): string {
  return pxTruncate(oneLine(text), width);
}

// Puts one text on the left and one on the right, with spaces between them.
// A long left text is cut, so the right one and the label after the left one are always complete.
export function spread(left: string, right: string, width: number, label = ""): string {
  const space = getTextWidth(" ");
  const fitted = cut(left, width - getTextWidth(label) - getTextWidth(right) - 3 * space) + label;
  const free = width - getTextWidth(fitted) - getTextWidth(right);
  return fitted + " ".repeat(Math.max(1, Math.floor(free / space))) + right;
}

// Splits a text into lines that fit the width, between words when possible.
export function wrap(text: string, width: number): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split("\n")) {
    let line = "";
    for (let word of paragraph.split(/\s+/)) {
      const longer = line ? `${line} ${word}` : word;
      if (getTextWidth(longer) <= width) {
        line = longer;
        continue;
      }
      if (line) lines.push(line);
      // One word that is wider than the display has to be cut.
      while (getTextWidth(word) > width) {
        const letters = [...word];
        let count = letters.length;
        while (count > 1 && getTextWidth(letters.slice(0, count).join("")) > width) count--;
        lines.push(letters.slice(0, count).join(""));
        word = letters.slice(count).join("");
      }
      line = word;
    }
    lines.push(line);
  }
  return lines;
}

// Keeps the first lines and marks with "…" that there was more.
export function firstLines(lines: string[], count: number, width: number): string[] {
  if (lines.length <= count) return lines;
  const kept = lines.slice(0, count);
  kept[count - 1] = `${pxTruncate(kept[count - 1]!, width - getTextWidth("..."))}`.replace(/\.*$/, "...");
  return kept;
}
