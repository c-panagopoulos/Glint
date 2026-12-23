import type { Category, ClassifiedEmail, InboxState, Priority } from "@gmail-reader/shared";

// Invented emails with ready answers, so the demo needs no server, Gmail or LLM.
type DemoEmail = [
  category: Category,
  priority: Priority,
  hoursAgo: number,
  from: string,
  subject: string,
  summary: string,
  reason: string,
];

const demoEmails: DemoEmail[] = [
  ["expiring", "high", 0.4, "Example Cloud", "Your API key expires in 3 days", "The API key \"home-server\" expires in 3 days; create a new one.", "The key stops working soon."],
  ["action", "high", 2, "Maria, Example Studio", "Interview tomorrow at 11:00", "Confirm that you can join the interview tomorrow at 11:00.", "Someone is waiting for an answer."],
  ["security", "high", 3, "Example Accounts", "New sign-in to your account", "A new device in another country signed in to your account.", "Possible access by someone else."],
  ["coupon", "medium", 4, "Example Outdoor", "A gift for the holidays", "20% off everything until Sunday with code WINTER20.", "Contains a coupon code."],
  ["delivery", "medium", 6, "Example Courier", "Το δέμα σας έφτασε", "Το δέμα είναι στο locker έως την Τετάρτη.", "A parcel must be picked up."],
  ["restock", "medium", 9, "Example Shop", "It's back: mechanical keyboard K2", "The keyboard you asked about is in stock again.", "The user asked to be told."],
  ["payment", "medium", 20, "Example Energy", "Ο λογαριασμός σας εκδόθηκε", "Λογαριασμός 42,10 €, πληρωμή έως 30/12.", "A bill with a due date."],
  ["other", "low", 1, "Example Shoes", "LAST CHANCE! Up to 50% off", "The biggest sale of the year ends tonight.", "Ad without a coupon code."],
  ["other", "low", 5, "Example Jobs", "Senior Backend Developer and 6 more jobs", "New jobs that match your search.", "Automatic job alert."],
  ["other", "low", 8, "JS Weekly Example", "Weekly JavaScript news", "The ten most popular articles of the week.", "Newsletter."],
];

export function createDemoInbox(): InboxState {
  const now = Date.now();
  const emails = demoEmails.map(
    ([category, priority, hoursAgo, from, subject, summary, reason], index): ClassifiedEmail => ({
      id: `demo-${index}`,
      from,
      subject,
      receivedAt: new Date(now - hoursAgo * 3_600_000).toISOString(),
      classification: { category, priority, summary, reason },
    }),
  );
  return { emails, refreshing: false, updatedAt: new Date(now).toISOString(), error: null };
}
