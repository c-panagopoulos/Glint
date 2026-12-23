import type { Classification, Email, Priority } from "@gmail-reader/shared";

// Any function with this shape can classify emails: the fake one now, the LLM later.
export type Classifier = (email: Email) => Promise<Classification>;

const keywords: Record<Exclude<Priority, "low">, string[]> = {
  high: ["urgent", "interview"],
  medium: ["πληρωμή", "invoice"],
};

export const fakeClassifier: Classifier = async (email) => {
  const text = `${email.subject} ${email.body}`.toLowerCase();

  for (const priority of ["high", "medium"] as const) {
    const match = keywords[priority].find((word) => text.includes(word));
    if (match) {
      return {
        category: "other",
        priority,
        summary: email.subject.slice(0, 200),
        reason: `Contains the word "${match}"`,
        todo: "",
      };
    }
  }

  return {
    category: "other",
    priority: "low",
    summary: email.subject.slice(0, 200),
    reason: "No important keyword found",
    todo: "",
  };
};
