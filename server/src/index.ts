import express from "express";
import { fakeClassifier } from "./classifier.ts";
import { fakeEmails } from "./fakeEmails.ts";
import { classifyInbox } from "./inbox.ts";

const app = express();
const port = Number(process.env.PORT ?? 3000);

app.get("/api/emails", async (_req, res) => {
  const emails = await classifyInbox(fakeEmails, fakeClassifier);
  res.json(emails);
});

// Only reachable from this container (VS Code forwards the port to your browser).
app.listen(port, "127.0.0.1", (error) => {
  if (error) throw error;
  console.log(`Server running on http://localhost:${port}`);
});
