import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import compression from "compression";
import express from "express";
import { EmailIdsSchema, TodoRequestSchema } from "@gmail-reader/shared";
import { z } from "zod";
import { allowG2App } from "./apiKey.ts";
import { type EmailSource, fakeSource } from "./emailSource.ts";
import { cleanEmailText } from "./cleanEmailText.ts";
import { findClassified, prepareDatabase } from "./emailStore.ts";
import { createOAuthClient, getAuthUrl, loadAuthorizedClient, saveTokensFromCode } from "./gmail/auth.ts";
import { gmailSource } from "./gmail/fetchEmails.ts";
import { acceptTodo, clearEmails, completeTodo, getInboxState, refreshInbox, restoreEmails } from "./inboxState.ts";
import { llmClassifier, model } from "./llmClassifier.ts";

const app = express();
const port = Number(process.env.PORT ?? 3000);
const maxEmails = Number(process.env.GMAIL_MAX_EMAILS ?? 100);
const refreshMinutes = Number(process.env.REFRESH_MINUTES ?? 1);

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
async function chooseSource(): Promise<EmailSource> {
  const auth = await loadAuthorizedClient();
  return auth ? gmailSource(auth, maxEmails) : fakeSource;
}

// Runs in the background: nobody waits for it, so it must handle its own errors.
function refresh() {
  chooseSource()
    .then((source) => refreshInbox(source, llmClassifier, model))
    .catch((error) => console.error("Refresh failed:", error));
}

app.use("/api", allowG2App);

// Answers at once with the latest classified emails; the LLM work happens in refresh().
app.get("/api/emails", (_req, res) => {
  res.json(getInboxState());
});

// Hides emails from the dashboard and the glasses, not from Gmail. The caller says which ones,
// so an email that arrived a moment ago and was not seen yet stays.
app.post("/api/emails/clear", express.json(), async (req, res) => {
  const body = EmailIdsSchema.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: "Send the ids of the emails as JSON" });
    return;
  }
  await clearEmails(body.data.ids);
  res.json(getInboxState());
});

// The undo of clear.
app.post("/api/emails/restore", express.json(), async (req, res) => {
  const body = EmailIdsSchema.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: "Send the ids of the emails as JSON" });
    return;
  }
  await restoreEmails(body.data.ids);
  res.json(getInboxState());
});

// Adds the suggestion of an email to the to-do list. The text comes from our database and
// not from the request, so only what the LLM check produced can enter the list.
app.post("/api/todos", express.json(), async (req, res) => {
  const body = TodoRequestSchema.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: "Send the emailId as JSON" });
    return;
  }
  if (!(await acceptTodo(body.data.emailId))) {
    res.status(404).json({ error: "This email has no to-do" });
    return;
  }
  res.json(getInboxState());
});

app.post("/api/todos/done", express.json(), async (req, res) => {
  const body = TodoRequestSchema.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: "Send the emailId as JSON" });
    return;
  }
  await completeTodo(body.data.emailId);
  res.json(getInboxState());
});

// The full text of one email, straight from Gmail: we do not store it (docs/adr/0014).
app.get("/api/emails/:id", async (req, res) => {
  const [known] = await findClassified([req.params.id]);
  if (!known) {
    res.status(404).json({ error: "Unknown email" });
    return;
  }
  try {
    const { body } = await (await chooseSource()).getEmail(known.id);
    res.json({ id: known.id, text: cleanEmailText(body, 8000) });
  } catch (error) {
    console.error(`Could not read email ${known.id}:`, error);
    res.status(502).json({ error: "Could not read the email from Gmail" });
  }
});

// The built pages (npm run build), on the same address as the API: the phone needs one
// address only, and no CORS. During development Vite serves them instead.
const folder = (path: string) => fileURLToPath(new URL(path, import.meta.url));
app.use(compression());
// The names of the files in /assets change with their content, so a browser can keep them.
app.use("/assets", express.static(folder("../../client/dist/assets"), { immutable: true, maxAge: "1y" }));
app.use("/g2", express.static(folder("../../glasses/dist")));
app.use(express.static(folder("../../client/dist")));
// The daily page is the same file as the story: the page itself looks at the address.
app.get("/today", (_req, res) => res.sendFile("index.html", { root: folder("../../client/dist") }));

await prepareDatabase();

// Only reachable from this machine. Tailscale passes requests on to it: see docs/adr/0019.
app.listen(port, "127.0.0.1", (error) => {
  if (error) throw error;
  console.log(`Server running on http://localhost:${port}`);
  refresh();
  setInterval(refresh, refreshMinutes * 60_000);
});
