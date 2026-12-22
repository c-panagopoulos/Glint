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

// Gemma 4 opens its "thinking" channel with token 100 (<|channel>). With a JSON schema
// it sometimes does so on its own, which made each email take ~30 s instead of ~6 s.
// logit_bias false forbids that token. The id only holds for Gemma 4 models.
const noThinking = model.startsWith("gemma-4") ? { logit_bias: { "100": false } } : {};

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
    .array(
      z.object({
        message: z.object({ content: z.string() }),
        // "stop" = the model finished; "length" = it hit max_tokens and was cut off.
        finish_reason: z.string().nullish(),
      }),
    )
    .min(1),
});

export const llmClassifier: Classifier = async (email: Email) => {
  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      temperature: 0, // same email → same answer
      // The answer itself is ~60 tokens. The extra room is a safety margin in case
      // the model still starts thinking; finish_reason below catches a cut-off answer.
      max_tokens: 1024,
      ...noThinking,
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
  const { message, finish_reason } = data.choices[0]!;

  // An empty or cut-off answer would only give a vague "Unexpected end of JSON input".
  if (finish_reason === "length" || message.content.trim() === "") {
    throw new Error(
      `LLM answer was empty or cut off (finish_reason: ${finish_reason}). ` +
        "The model may be spending its tokens on thinking: raise max_tokens or turn thinking off.",
    );
  }

  // The model returns JSON as text: parse it, then let Zod check the shape.
  return ClassificationSchema.parse(JSON.parse(message.content));
};
