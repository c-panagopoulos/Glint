// Run from the project root: npm run try:notify
// Sends one invented notification of each kind to the phone.
import { createDemoInbox } from "@gmail-reader/shared/demo";
import { chooseUrgency, notificationsOn, sendNotification } from "./notify.ts";

if (!notificationsOn) throw new Error("Set NTFY_URL and NTFY_TOPIC in .env first");

for (const kind of ["urgent", "normal"] as const) {
  const email = createDemoInbox().emails.find((e) => chooseUrgency(e.classification) === kind)!;
  await sendNotification(email, kind);
  console.log(`Sent (${kind}): ${email.classification.summary}`);
}
