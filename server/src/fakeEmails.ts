import type { Email } from "@gmail-reader/shared";

export const fakeEmails: Email[] = [
  {
    id: "1",
    from: "newsletter@example.com",
    subject: "Weekly JavaScript news",
    body: "The ten most popular articles of the week.",
    receivedAt: "2026-12-21T09:30:00Z",
  },
  {
    id: "2",
    from: "hr@example.com",
    subject: "Interview tomorrow at 11:00",
    body: "Please confirm that you can join the video call.",
    receivedAt: "2026-12-21T08:15:00Z",
  },
  {
    id: "3",
    from: "billing@example.com",
    subject: "Ο λογαριασμός σας εκδόθηκε",
    body: "Το ποσό είναι 42,10 € και η πληρωμή λήγει στις 30/12.",
    receivedAt: "2026-12-20T17:00:00Z",
  },
  {
    id: "4",
    from: "security@example.com",
    subject: "Urgent: new sign-in to your account",
    body: "We noticed a sign-in from a new device.",
    receivedAt: "2026-12-21T07:00:00Z",
  },
];
