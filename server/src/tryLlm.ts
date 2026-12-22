// Run from the project root: npm run try:llm
// Classifies the fake emails with the real LLM and prints the result.
import { fakeEmails } from "./fakeEmails.ts";
import { classifyInbox } from "./inbox.ts";
import { llmClassifier } from "./llmClassifier.ts";

const started = Date.now();
const results = await classifyInbox(fakeEmails, llmClassifier);

for (const email of results) {
  const { priority, summary, reason } = email.classification;
  console.log(`[${priority.toUpperCase()}] ${email.subject}\n   ${summary}\n   (${reason})\n`);
}
console.log(`${results.length} emails in ${((Date.now() - started) / 1000).toFixed(1)} s`);
