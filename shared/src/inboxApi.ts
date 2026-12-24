import { FullEmailSchema, InboxStateSchema, type InboxState } from "./email.ts";

// What the daily page and the glasses can do with the inbox. There are two versions:
// the real one asks our server, and the one of the demo keeps everything in memory.
// Every change answers with the new state of the inbox.
export type InboxApi = {
  load(): Promise<InboxState>;
  loadText(emailId: string): Promise<string>;
  addTodo(emailId: string): Promise<InboxState>;
  finishTodo(emailId: string): Promise<InboxState>;
  clear(ids: string[]): Promise<InboxState>;
  restore(ids: string[]): Promise<InboxState>;
};

// `ask` sends the request and returns the JSON of the answer. With a body it is a POST.
export function createServerApi(ask: (path: string, body?: object) => Promise<unknown>): InboxApi {
  const inbox = async (path: string, body?: object) => InboxStateSchema.parse(await ask(path, body));
  return {
    load: () => inbox("/api/emails"),
    loadText: async (emailId) =>
      FullEmailSchema.parse(await ask(`/api/emails/${encodeURIComponent(emailId)}`)).text,
    addTodo: (emailId) => inbox("/api/todos", { emailId }),
    finishTodo: (emailId) => inbox("/api/todos/done", { emailId }),
    clear: (ids) => inbox("/api/emails/clear", { ids }),
    restore: (ids) => inbox("/api/emails/restore", { ids }),
  };
}
