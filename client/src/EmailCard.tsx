import type { ClassifiedEmail } from "@gmail-reader/shared";
import { categoryLabels, senderName, timeAgo } from "./format.ts";

export function EmailCard({ email }: { email: ClassifiedEmail }) {
  const { category, priority, summary, reason } = email.classification;

  return (
    <li className={`email ${priority}`}>
      <div className="email-meta">
        <span className="priority">{priority}</span>
        <span className="category">{categoryLabels[category]}</span>
        <time dateTime={email.receivedAt}>{timeAgo(email.receivedAt)}</time>
      </div>
      <h3>{summary}</h3>
      <p className="email-source">
        <span>{senderName(email.from)}</span> · {email.subject}
      </p>
      <p className="email-reason">Why: {reason}</p>
    </li>
  );
}
