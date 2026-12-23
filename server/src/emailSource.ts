import type { Email } from "@gmail-reader/shared";
import { fakeEmails } from "./fakeEmails.ts";

// Where emails come from: Gmail or the fake ones. Asking for the ids first is cheap,
// so we only download the emails we have not seen before.
export type EmailSource = {
  isDemo: boolean; // invented emails must not send notifications
  listIds: () => Promise<string[]>;
  getEmail: (id: string) => Promise<Email>;
};

// Demo mode, when Gmail is not connected.
export const fakeSource: EmailSource = {
  isDemo: true,
  listIds: async () => fakeEmails.map((email) => email.id),
  getEmail: async (id) => {
    const email = fakeEmails.find((fake) => fake.id === id);
    if (!email) throw new Error(`No fake email with id ${id}`);
    return email;
  },
};
