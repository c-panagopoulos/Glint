import { z } from "zod";

export const EmailSchema = z.object({
  id: z.string(),
  from: z.string(),
  subject: z.string(),
  body: z.string(),
  receivedAt: z.iso.datetime(),
});

export const PrioritySchema = z.enum(["high", "medium", "low"]);

// The shape we will ask the LLM to return for each email.
export const ClassificationSchema = z.object({
  priority: PrioritySchema,
  summary: z.string().min(1).max(200),
  reason: z.string().min(1).max(200),
});

export type Email = z.infer<typeof EmailSchema>;
export type Priority = z.infer<typeof PrioritySchema>;
export type Classification = z.infer<typeof ClassificationSchema>;
export type ClassifiedEmail = Email & { classification: Classification };
