import { gmail, type gmail_v1 } from "@googleapis/gmail";
import type { OAuth2Client } from "google-auth-library";
import { EmailSchema, type Email } from "@gmail-reader/shared";
import type { EmailSource } from "../emailSource.ts";
import { htmlToText } from "../htmlToText.ts";

export function gmailSource(auth: OAuth2Client, max: number): EmailSource {
  const api = gmail({ version: "v1", auth });

  return {
    isDemo: false,
    listIds: async () => {
      // Same search syntax as the Gmail search box. Older emails leave the list by themselves.
      const { data } = await api.users.messages.list({
        userId: "me",
        q: "in:inbox newer_than:5d",
        maxResults: max,
      });
      return (data.messages ?? []).flatMap(({ id }) => id ?? []);
    },
    getEmail: async (id) => {
      const { data } = await api.users.messages.get({ userId: "me", id, format: "full" });
      return toEmail(data);
    },
  };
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
    body: findBody(message.payload) || message.snippet || "",
    receivedAt: new Date(Number(message.internalDate)).toISOString(),
  });
}

// Most emails have the same content twice, as plain text and as HTML. Plain text is the
// easy one, but ads often have only HTML, or a plain text that just says "open in browser".
function findBody(payload: gmail_v1.Schema$MessagePart | undefined): string {
  const plain = findPart(payload, "text/plain")?.trim() ?? "";
  if (plain.length >= 200) return plain;

  const html = findPart(payload, "text/html");
  const fromHtml = html ? htmlToText(html) : "";
  return fromHtml.length > plain.length ? fromHtml : plain;
}

// An email is a tree of parts (text, HTML, attachments). Find the first one of this type.
function findPart(
  part: gmail_v1.Schema$MessagePart | undefined,
  mimeType: string,
): string | undefined {
  if (!part) return undefined;
  // A part with a file name is an attachment, not the message itself.
  if (part.mimeType === mimeType && part.body?.data && !part.filename) {
    return Buffer.from(part.body.data, "base64url").toString("utf8");
  }
  for (const child of part.parts ?? []) {
    const text = findPart(child, mimeType);
    if (text) return text;
  }
  return undefined;
}
