import type { Category, ClassifiedEmail, InboxState, Priority, Todo } from "./email.ts";
import type { InboxApi } from "./inboxApi.ts";

// Invented emails with ready answers, so the demo needs no server, Gmail or LLM.
type DemoEmail = [
  category: Category,
  priority: Priority,
  hoursAgo: number,
  from: string,
  subject: string,
  summary: string,
  reason: string,
  todo?: string,
];

const demoEmails: DemoEmail[] = [
  ["expiring", "high", 0.4, "Example Cloud", "Your API key expires in 3 days", "The API key \"home-server\" expires in 3 days; create a new one.", "The key stops working soon.", 'Create a new "home-server" API key'],
  ["action", "high", 2, "Maria, Example Studio", "Interview tomorrow at 11:00", "Confirm that you can join the interview tomorrow at 11:00.", "Someone is waiting for an answer.", "Confirm the interview tomorrow at 11:00"],
  ["security", "high", 3, "Example Accounts", "New sign-in to your account", "A new device in another country signed in to your account.", "Possible access by someone else.", "Check the new sign-in and change the password"],
  ["coupon", "medium", 4, "Example Outdoor", "A gift for the holidays", "20% off everything until Sunday with code WINTER20.", "Contains a coupon code."],
  ["delivery", "medium", 6, "Example Courier", "Your parcel has arrived", "The parcel is in the locker until Wednesday.", "A parcel must be picked up.", "Pick up the parcel by Wednesday"],
  ["restock", "medium", 9, "Example Shop", "It's back: mechanical keyboard K2", "The keyboard you asked about is in stock again.", "The user asked to be told."],
  ["payment", "medium", 20, "Example Energy", "Your bill is ready", "Electricity bill of €42.10, due on 30 December.", "A bill with a due date.", "Pay €42.10 by 30 December"],
  ["other", "low", 1, "Example Shoes", "LAST CHANCE! Up to 50% off", "The biggest sale of the year ends tonight.", "Ad without a coupon code."],
  ["other", "low", 5, "Example Jobs", "Senior Backend Developer and 6 more jobs", "New jobs that match your search.", "Automatic job alert."],
  ["other", "low", 8, "JS Weekly Example", "Weekly JavaScript news", "The ten most popular articles of the week.", "Newsletter."],
];

export function createDemoInbox(): InboxState {
  const now = Date.now();
  const emails = demoEmails.map(
    ([category, priority, hoursAgo, from, subject, summary, reason, todo = ""], index): ClassifiedEmail => ({
      id: `demo-${index}`,
      from,
      subject,
      receivedAt: new Date(now - hoursAgo * 3_600_000).toISOString(),
      classification: { category, priority, summary, reason, todo },
    }),
  );
  const parcel = emails.find((email) => email.classification.category === "delivery")!;
  return {
    emails,
    todos: [toTodo(parcel)], // one that was accepted earlier
    refreshing: false,
    updatedAt: new Date(now).toISOString(),
    error: null,
  };
}

function toTodo({ id, from, subject, classification }: ClassifiedEmail): Todo {
  return { emailId: id, text: classification.todo, from, subject, addedAt: new Date().toISOString() };
}

// Behaves like our server, but the changes live only here, until the page is loaded again.
export function createDemoApi(): InboxApi {
  let inbox = createDemoInbox();
  const all = inbox.emails;
  const find = (emailId: string) => all.find((email) => email.id === emailId);
  const change = async (next: Partial<InboxState>) => (inbox = { ...inbox, ...next });
  const others = (emailId: string) => inbox.todos.filter((todo) => todo.emailId !== emailId);

  return {
    load: async () => inbox,
    loadText: async (emailId) => {
      const email = find(emailId);
      return email ? getDemoText(email) : "";
    },
    addTodo: (emailId) => {
      const email = find(emailId);
      return change(email ? { todos: [toTodo(email), ...others(emailId)] } : {});
    },
    finishTodo: (emailId) => change({ todos: others(emailId) }),
    clear: (ids) => change({ emails: inbox.emails.filter((email) => !ids.includes(email.id)) }),
    restore: (ids) =>
      change({ emails: all.filter((email) => ids.includes(email.id) || inbox.emails.includes(email)) }),
  };
}

// The full text of a demo email. One is long, to show how the pages work.
function getDemoText(email: ClassifiedEmail): string {
  if (email.classification.category !== "expiring") {
    return `Hello,\n\n${email.classification.summary}\n\nThis email was invented for the demo.`;
  }
  return [
    "Hello,",
    'The API key "home-server" of your project will expire in 3 days. After that, every request that uses it will be refused.',
    "What you need to do:\n1. Open the console and create a new key.\n2. Replace the old key in your applications.\n3. Delete the old key when nothing uses it any more.",
    "If you do nothing, your applications will stop working on that day. Your data and your settings are not affected.",
    "You receive this email because you are the owner of the project. We send one more reminder on the last day.",
    "The Example Cloud team\nThis email was invented for the demo.",
  ].join("\n\n");
}
