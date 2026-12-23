// Deterministic safety steps around the LLM: they work the same whatever the model does.
// See docs/adr/0010-prompt-injection-defence.md.

// Characters a person cannot see but the model still reads. Attackers use them to hide
// orders (U+E0000-E007F "tags" can spell a whole sentence); newsletters use some as spacing.
const invisible =
  /[\u{E0000}-\u{E007F}\u00AD\u034F\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/gu;

export function removeInvisible(text: string): string {
  return text.replace(invisible, "");
}

// Things a one-sentence summary never needs, but a phishing email would love to place there.
const unsafeOutput = [
  /!?\[[^\]]*\]\([^)]*\)/g, // markdown links and images
  /<\/?[a-z][^>]*>/gi, // HTML tags
  /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, // email addresses
  /(?:https?:\/\/|www\.)\S+/gi, // links
  /\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}\/\S*/gi, // links without http, e.g. evil.com/login
];

// Runs on the text the LLM wrote, before anyone sees it.
export function cleanLlmText(text: string, maxChars = 200): string {
  let clean = removeInvisible(text);
  for (const pattern of unsafeOutput) clean = clean.replace(pattern, "[removed]");
  return clean.slice(0, maxChars); // "[removed]" can be longer than what it replaced
}
