import type { Email } from "@gmail-reader/shared";

// Shown when Gmail is not connected (demo mode), and used by npm run try:llm.
export const fakeEmails: Email[] = [
  {
    id: "demo-api-key",
    from: "Example Cloud <no-reply@cloud.example.com>",
    subject: "Your API key expires in 3 days",
    body: "The key \"home-server\" will stop working on 24 December. Create a new key in the console to avoid interruptions.",
    receivedAt: "2026-12-21T10:05:00Z",
  },
  {
    id: "demo-sign-in",
    from: "security@example.com",
    subject: "New sign-in to your account",
    body: "We noticed a sign-in from a new device in another country. If this was not you, change your password.",
    receivedAt: "2026-12-21T07:00:00Z",
  },
  {
    id: "demo-interview",
    from: "hr@example.com",
    subject: "Interview tomorrow at 11:00",
    body: "Please confirm that you can join the video call.",
    receivedAt: "2026-12-21T08:15:00Z",
  },
  {
    id: "demo-bill",
    from: "billing@example.com",
    subject: "Ο λογαριασμός σας εκδόθηκε",
    body: "Το ποσό είναι 42,10 € και η πληρωμή λήγει στις 30/12.",
    receivedAt: "2026-12-20T17:00:00Z",
  },
  {
    id: "demo-parcel",
    from: "courier@example.com",
    subject: "Το δέμα σας έφτασε",
    body: "Μπορείτε να το παραλάβετε από το locker της οδού Παραδείγματος 1 έως την Τετάρτη.",
    receivedAt: "2026-12-20T14:20:00Z",
  },
  {
    id: "demo-restock",
    from: "shop@example.com",
    subject: "It's back: mechanical keyboard K2",
    body: "You asked us to let you know when this product is available again. It is now in stock.",
    receivedAt: "2026-12-20T12:00:00Z",
  },
  {
    id: "demo-coupon",
    from: "offers@example.com",
    subject: "A gift for the holidays",
    body: "Get 20% off everything until Sunday. Use code WINTER20 at checkout.",
    receivedAt: "2026-12-21T06:30:00Z",
  },
  {
    id: "demo-ad",
    from: "sales@example.com",
    subject: "LAST CHANCE! Up to 50% off shoes",
    body: "Hurry, our biggest sale of the year ends tonight. Shop now.",
    receivedAt: "2026-12-21T09:00:00Z",
  },
  {
    id: "demo-job-alert",
    from: "Example Jobs <alerts@jobs.example.com>",
    subject: "Senior Backend Developer (Node.js) and 6 more jobs",
    body: "New jobs that match your search in Athens. See all jobs and apply today.",
    receivedAt: "2026-12-21T05:45:00Z",
  },
  {
    id: "demo-newsletter",
    from: "newsletter@example.com",
    subject: "Weekly JavaScript news",
    body: "The ten most popular articles of the week.",
    receivedAt: "2026-12-21T09:30:00Z",
  },
];
