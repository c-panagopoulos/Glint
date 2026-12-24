import { z } from "zod";

export const EmailSchema = z.object({
  id: z.string(),
  from: z.string(),
  subject: z.string(),
  body: z.string(),
  receivedAt: z.iso.datetime(),
});

export const PrioritySchema = z.enum(["high", "medium", "low"]);

// What an email is about (the priority says how urgent it is).
// The order matters: when two fit, the first one wins.
export const CategorySchema = z.enum([
  "security",
  "expiring",
  "payment",
  "action",
  "delivery",
  "restock",
  "coupon",
  "other",
]);

// The shape we will ask the LLM to return for each email.
export const ClassificationSchema = z.object({
  category: CategorySchema, // first, so the LLM decides what the email is before how urgent
  priority: PrioritySchema,
  summary: z.string().min(1).max(300),
  reason: z.string().min(1).max(200),
  todo: z.string().max(120), // what the user should do, or "" when there is nothing to do
});

// A classified email, as we store it and send it to the dashboard: without the body.
export const ClassifiedEmailSchema = EmailSchema.omit({ body: true }).extend({
  classification: ClassificationSchema,
});

// Something the user chose to do, from the suggestion of an email. One per email at most.
export const TodoSchema = z.object({
  emailId: z.string(),
  text: z.string(),
  from: z.string(),
  subject: z.string(),
  addedAt: z.iso.datetime(),
});

// What GET /api/emails returns.
export const InboxStateSchema = z.object({
  emails: z.array(ClassifiedEmailSchema),
  todos: z.array(TodoSchema), // the ones that are not done, newest first
  refreshing: z.boolean(),
  updatedAt: z.iso.datetime().nullable(),
  error: z.string().nullable(),
});

// What GET /api/emails/:id returns: the text comes from Gmail, we do not store it.
export const FullEmailSchema = z.object({ id: z.string(), text: z.string() });

// What POST /api/emails/clear and POST /api/emails/restore receive.
export const EmailIdsSchema = z.object({ ids: z.array(z.string()).max(500) });

// What POST /api/todos and POST /api/todos/done receive.
export const TodoRequestSchema = z.object({ emailId: z.string() });

export type Email = z.infer<typeof EmailSchema>;
export type Category = z.infer<typeof CategorySchema>;
export type Priority = z.infer<typeof PrioritySchema>;
export type Classification = z.infer<typeof ClassificationSchema>;
export type ClassifiedEmail = z.infer<typeof ClassifiedEmailSchema>;
export type Todo = z.infer<typeof TodoSchema>;
export type InboxState = z.infer<typeof InboxStateSchema>;
