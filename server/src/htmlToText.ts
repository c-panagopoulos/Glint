import { convert } from "html-to-text";

// Text hidden with CSS: a person does not see it, but the LLM would read it. Newsletters
// use it for the inbox preview, attackers to hide orders. This only catches the common
// inline styles; the other steps of docs/adr/0010 still apply to what gets through.
const hiddenStyles = ["display:none", "display: none", "visibility:hidden", "visibility: hidden"];

export function htmlToText(html: string): string {
  return convert(html, {
    wordwrap: false,
    limits: { maxInputLength: 1_000_000, maxDepth: 100 }, // a stranger wrote this HTML
    selectors: [
      { selector: "a", options: { ignoreHref: true } }, // keep the link text, not the address
      { selector: "img", format: "skip" },
      { selector: "[hidden]", format: "skip" },
      ...hiddenStyles.map((style) => ({ selector: `[style*="${style}" i]`, format: "skip" })),
    ],
  }).trim();
}
