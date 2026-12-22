// Real emails carry a lot the LLM does not need to judge importance: links, invisible
// characters from newsletters, signatures and the whole earlier conversation in replies.
// Every character costs reading time on a CPU model, so we send only what helps.

// The line where a quoted reply starts, e.g.
//   "On Mon, 22 Dec 2026 at 10:00, Maria <m@example.com> wrote:"
//   "Στις Δευ, 22 Δεκ 2026 στις 10:00, ο/η Maria <m@example.com> έγραψε:"
const replyHeader = /^(On .+ wrote|Στις .+ έγραψε):\s*$/m;

// Outlook style quoted reply.
const outlookReply = /^-{2,}\s*Original Message\s*-{2,}\s*$/im;

// "-- " on its own line is the standard start of an email signature.
const signature = /^-- ?$/m;

const url = /https?:\/\/\S+/g;

// Zero-width and other invisible characters that newsletters use as spacing.
const invisible = /[\u034F\u00AD\u200B-\u200F\u2060\uFEFF]/g;

export function cleanEmailText(text: string, maxChars = 1500): string {
  let clean = text.replace(/\r\n?/g, "\n");

  // Cut everything from the first quoted-reply or signature marker onwards.
  for (const marker of [replyHeader, outlookReply, signature]) {
    const match = marker.exec(clean);
    if (match) clean = clean.slice(0, match.index);
  }

  clean = clean
    .split("\n")
    .filter((line) => !line.startsWith(">")) // quoted lines that were left
    .join("\n")
    .replace(invisible, "")
    .replace(url, "[link]")
    .replace(/[ \t]+/g, " ") // runs of spaces → one space
    .replace(/ *\n */g, "\n") // spaces around line breaks
    .replace(/\n{3,}/g, "\n\n") // at most one empty line in a row
    .trim();

  if (clean.length <= maxChars) return clean;

  // Cut at the last space before the limit, so we do not split a word in half.
  const cut = clean.slice(0, maxChars);
  const lastSpace = cut.lastIndexOf(" ");
  return `${cut.slice(0, lastSpace > maxChars * 0.8 ? lastSpace : maxChars)}…`;
}
