import { removeInvisible } from "./textSafety.ts";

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

// Words that announce a coupon code, in English and Greek.
const couponWords = /\b(?:coupon|voucher|promo(?:tion)?(?:al)?[ -]?code|discount code|use (?:the )?code|with code|code:|at checkout)|κουπόνι|κωδικ(?:ός|ό|οί|ούς)/gi;

const url = /https?:\/\/\S+/g;

export function cleanEmailText(text: string, maxChars = 1500): string {
  let clean = removeInvisible(text.replace(/\r\n?/g, "\n"));

  // Cut everything from the first quoted-reply or signature marker onwards.
  for (const marker of [replyHeader, outlookReply, signature]) {
    const match = marker.exec(clean);
    if (match) clean = clean.slice(0, match.index);
  }

  clean = clean
    .split("\n")
    .filter((line) => !line.startsWith(">")) // quoted lines that were left
    .join("\n")
    .replace(url, "[link]")
    .replace(/[ \t]+/g, " ") // runs of spaces → one space
    .replace(/ *\n */g, "\n") // spaces around line breaks
    .replace(/\n{3,}/g, "\n\n") // at most one empty line in a row
    .trim();

  if (clean.length <= maxChars) return clean;

  // Cut at the last space before the limit, so we do not split a word in half.
  const cut = clean.slice(0, maxChars);
  const lastSpace = cut.lastIndexOf(" ");
  const end = lastSpace > maxChars * 0.8 ? lastSpace : maxChars;
  return `${clean.slice(0, end)}…${findCouponText(clean.slice(end))}`;
}

// Something that looks like a code: 4-20 characters, with a digit or all in capitals.
const codeLike = /(?<![\p{L}\d-])(?:(?=[\p{L}-]*\d)[\p{L}\d-]{4,20}|\p{Lu}{4,20})(?![\p{L}\d-])/u;

// Is there a code close to a word that announces one? The LLM tends to call every sale a coupon.
export function mentionsCouponCode(email: { subject: string; body: string }): boolean {
  const text = removeInvisible(`${email.subject}\n${email.body}`).replace(url, "");
  return [...text.matchAll(couponWords)].some((match) =>
    codeLike.test(text.slice(Math.max(0, match.index - 80), match.index + 120)),
  );
}

// Ads often place the coupon code near the end, in the part we cut off.
// Returns up to two short pieces of text around the words that announce one.
function findCouponText(text: string): string {
  let result = "";
  let coveredTo = 0;
  for (const match of text.matchAll(couponWords)) {
    if (match.index < coveredTo) continue; // already inside the previous piece
    const start = Math.max(coveredTo, match.index - 80);
    coveredTo = match.index + 120;
    const isSecond = result !== "";
    result += `\n${text.slice(start, coveredTo).trim()}…`;
    if (isSecond) break;
  }
  return result;
}
