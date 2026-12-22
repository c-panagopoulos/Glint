import { randomUUID } from "node:crypto";
import express from "express";
import { z } from "zod";
import { fakeEmails } from "./fakeEmails.ts";
import { createOAuthClient, getAuthUrl, loadAuthorizedClient, saveTokensFromCode } from "./gmail/auth.ts";
import { fetchRecentEmails } from "./gmail/fetchEmails.ts";
import { getInboxState, refreshInbox } from "./inboxState.ts";
import { llmClassifier } from "./llmClassifier.ts";

const app = express();
const port = Number(process.env.PORT ?? 3000);
// Each email takes the LLM a few seconds, so we start with a few.
const maxEmails = Number(process.env.GMAIL_MAX_EMAILS ?? 5);
const refreshMinutes = Number(process.env.REFRESH_MINUTES ?? 15);

// The random value of the sign-in that is in progress (see getAuthUrl).
let pendingState: string | null = null;

// Open this in the browser to connect Gmail.
app.get("/auth/google", (_req, res) => {
  pendingState = randomUUID();
  res.redirect(getAuthUrl(createOAuthClient(), pendingState));
});

const CallbackQuerySchema = z.object({ code: z.string(), state: z.string() });

// Google sends the browser back here after you allow access.
app.get("/auth/google/callback", async (req, res) => {
  const query = CallbackQuerySchema.safeParse(req.query);
  if (!query.success || pendingState === null || query.data.state !== pendingState) {
    res.status(400).send("Invalid sign-in callback. Start again at /auth/google");
    return;
  }
  pendingState = null;

  await saveTokensFromCode(createOAuthClient(), query.data.code);
  refresh(); // start reading the real emails now
  res.send("Gmail connected. Open /api/emails (the first emails appear after a minute or two)");
});

// Real Gmail when connected, otherwise the fake emails (demo mode).
async function loadEmails() {
  const auth = await loadAuthorizedClient();
  return auth ? fetchRecentEmails(auth, maxEmails) : fakeEmails;
}

function refresh() {
  // Not awaited on purpose: it runs in the background.
  void refreshInbox(loadEmails, llmClassifier);
}

// Answers at once with the latest classified emails; the LLM work happens in refresh().
app.get("/api/emails", (_req, res) => {
  res.json(getInboxState());
});

// Only reachable from this container (VS Code forwards the port to your browser).
app.listen(port, "127.0.0.1", (error) => {
  if (error) throw error;
  console.log(`Server running on http://localhost:${port}`);
  refresh();
  setInterval(refresh, refreshMinutes * 60_000);
});
