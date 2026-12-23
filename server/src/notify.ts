import { z } from "zod";
import type { Classification, ClassifiedEmail } from "@gmail-reader/shared";
import { categoryLabels, senderName } from "@gmail-reader/shared/format";
import { cleanLlmText } from "./textSafety.ts";

// Sends notifications to the phone through an ntfy server. The phone shows them,
// and the Even app passes them on to the glasses.

export type Urgency = "urgent" | "normal";

const normalCategories = ["delivery", "restock", "coupon"];

// Who deserves a notification? null means nobody is disturbed: the email is still
// in the dashboard and on the glasses.
export function chooseUrgency({ priority, category }: Classification): Urgency | null {
  if (priority === "high") return "urgent";
  if (priority === "medium" && normalCategories.includes(category)) return "normal";
  return null;
}

// Without NTFY_URL and NTFY_TOPIC the app works the same, only without notifications.
const env = z
  .object({
    NTFY_URL: z.url().optional(),
    NTFY_TOPIC: z.string().regex(/^[\w-]{1,64}$/).optional(),
    NTFY_TOKEN: z.string().min(1).optional(),
    DASHBOARD_URL: z.url().optional(), // opens when the notification is tapped
  })
  .parse(process.env);

export const notificationsOn = env.NTFY_URL !== undefined && env.NTFY_TOPIC !== undefined;

// ntfy: 4 = high, 3 = default. Lower ones are silent, and the Even app does not show
// silent notifications on the glasses.
const ntfyPriority: Record<Urgency, number> = { urgent: 4, normal: 3 };

export async function sendNotification(email: ClassifiedEmail, urgency: Urgency): Promise<void> {
  if (!env.NTFY_URL) return;
  const { category, summary } = email.classification;

  const response = await fetch(env.NTFY_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(env.NTFY_TOKEN && { Authorization: `Bearer ${env.NTFY_TOKEN}` }),
    },
    body: JSON.stringify({
      topic: env.NTFY_TOPIC,
      title: categoryLabels[category],
      // A stranger chose the sender name, so it gets the same cleaning as the LLM text.
      message: `${summary}\n${cleanLlmText(senderName(email.from))}`,
      priority: ntfyPriority[urgency],
      click: env.DASHBOARD_URL,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`ntfy answered with ${response.status}`);
}
