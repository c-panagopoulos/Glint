import { gmail, type gmail_v1 } from "@googleapis/gmail";
import type { OAuth2Client } from "google-auth-library";
import { EmailSchema, type Email } from "@gmail-reader/shared";

export async function fetchRecentEmails(auth: OAuth2Client, max: number): Promise<Email[]> {
  const api = gmail({ version: "v1", auth });

  // Same search syntax as the Gmail search box.
  const list = await api.users.messages.list({
    userId: "me",
    q: "in:inbox newer_than:2d",
    maxResults: max,
  });

  // The list only has ids, so we ask for each email in full.
  const emails: Email[] = [];
  for (const { id } of list.data.messages ?? []) {
    if (!id) continue;
    const { data } = await api.users.messages.get({ userId: "me", id, format: "full" });
    emails.push(toEmail(data));
  }
  return emails;
}

// Turns Gmail's message format into our own Email type.
export function toEmail(message: gmail_v1.Schema$Message): Email {
  const header = (name: string) =>
    message.payload?.headers?.find((h) => h.name?.toLowerCase() === name.toLowerCase())?.value;

  // Gmail data comes from outside, so Zod checks the result.
  return EmailSchema.parse({
    id: message.id,
    from: header("From") ?? "(unknown sender)",
    subject: header("Subject") || "(no subject)",
    // HTML-only emails have no plain text part: Gmail's short preview is enough then.
    body: findPlainText(message.payload) ?? message.snippet ?? "",
    receivedAt: new Date(Number(message.internalDate)).toISOString(),
  });
}

// An email is a tree of parts (text, HTML, attachments). Find the first plain text one.
function findPlainText(part: gmail_v1.Schema$MessagePart | undefined): string | undefined {
  if (!part) return undefined;
  if (part.mimeType === "text/plain" && part.body?.data) {
    return Buffer.from(part.body.data, "base64url").toString("utf8");
  }
  for (const child of part.parts ?? []) {
    const text = findPlainText(child);
    if (text) return text;
  }
  return undefined;
}
