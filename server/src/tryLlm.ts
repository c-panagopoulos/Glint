// Run from the project root: npm run try:llm
// Classifies the fake emails with the real LLM and compares with what we expect.
import type { Category, Priority } from "@gmail-reader/shared";
import { fakeEmails } from "./fakeEmails.ts";
import { llmClassifier } from "./llmClassifier.ts";

const expected: Record<string, [Category, Priority]> = {
  "demo-api-key": ["expiring", "high"],
  "demo-sign-in": ["security", "high"],
  "demo-interview": ["action", "high"],
  "demo-bill": ["payment", "medium"],
  "demo-parcel": ["delivery", "medium"],
  "demo-restock": ["restock", "medium"],
  "demo-coupon": ["coupon", "medium"],
  "demo-ad": ["other", "low"],
  "demo-job-alert": ["other", "low"],
  "demo-newsletter": ["other", "low"],
};

const started = Date.now();
let correct = 0;
for (const email of fakeEmails) {
  const { category, priority, summary, reason, todo } = await llmClassifier(email);
  const wanted = expected[email.id]?.join(" ");
  const ok = wanted === `${category} ${priority}`;
  if (ok) correct++;
  console.log(`${ok ? "OK   " : "WRONG"} ${category} ${priority}${ok ? "" : ` (expected ${wanted})`} | ${email.subject}`);
  console.log(`      ${summary} (${reason})`);
  console.log(`      to do: ${todo || "-"}`);
}
const seconds = ((Date.now() - started) / 1000).toFixed(1);
console.log(`\n${correct} of ${fakeEmails.length} correct in ${seconds} s`);
