import { z } from "zod";
import { ClassificationSchema, type Email } from "@gmail-reader/shared";
import type { Classifier } from "./classifier.ts";

// Settings come from the .env file (see .env.example), so no address lives in the code.
// process.env is outside data too, so Zod checks it and fails early with a clear message.
const EnvSchema = z.object({
  LLM_BASE_URL: z.url(),
  LLM_MODEL: z.string().min(1),
});
const { LLM_BASE_URL: baseUrl, LLM_MODEL: model } = EnvSchema.parse(process.env);

// Zod 4 turns our schema into JSON Schema. llama.cpp uses it to force the model
// to answer with exactly these fields: no extra text, no broken JSON.
const classificationJsonSchema = z.toJSONSchema(ClassificationSchema);

const systemPrompt = `You sort emails for a junior web developer who is looking for a job.
Priorities:
- high: needs action soon (job interviews, recruiters, security alerts, deadlines).
- medium: useful but not urgent (bills, service changes, deliveries).
- low: newsletters, ads, social media notifications.
"summary": one short sentence (max 15 words), in the language of the email.
"reason": why you chose this priority, max 10 words, in English.`;

// Only the parts of the OpenAI-style response that we read.
// Zod checks them at runtime, because fetch gives us "unknown" data.
const ChatResponseSchema = z.object({
  choices: z
    .array(z.object({ message: z.object({ content: z.string() }) }))
    .min(1),
});

export const llmClassifier: Classifier = async (email: Email) => {
  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      temperature: 0, // same email → same answer
      max_tokens: 200,
      messages: [
        { role: "system", content: systemPrompt },
        {
          role: "user",
          // Long emails cost minutes on a CPU, so we send only the start.
          content: `From: ${email.from}\nSubject: ${email.subject}\n\n${email.body.slice(0, 3000)}`,
        },
      ],
      response_format: {
        type: "json_schema",
        json_schema: { name: "classification", strict: true, schema: classificationJsonSchema },
      },
    }),
    // A CPU model may wait behind other requests: give it time, but not forever.
    signal: AbortSignal.timeout(5 * 60_000),
  });

  if (!response.ok) {
    throw new Error(`LLM request failed: ${response.status} ${await response.text()}`);
  }

  const data = ChatResponseSchema.parse(await response.json());
  const content = data.choices[0]!.message.content;

  // The model returns JSON as text: parse it, then let Zod check the shape.
  return ClassificationSchema.parse(JSON.parse(content));
};
