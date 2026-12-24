import type { ClassifiedEmail, InboxState, Todo } from "@gmail-reader/shared";
import type { InboxApi } from "@gmail-reader/shared/inbox-api";
import {
  confirmScreen,
  emailRow,
  emailScreen,
  listScreen,
  loadingScreen,
  messageScreen,
  rowsPerPage,
  textPages,
  todoRow,
  todoScreen,
  type Screen,
  type Tab,
  type Tabs,
} from "./screen.ts";

// What the app does after every touch. It does not know where it runs: main.ts connects it
// to the glasses, and the website runs the same code in its demo.

const refreshSeconds = 60;
const dotMs = 500;
const longWaitMs = 30_000; // after this, the loading text says what we know so far
const loadingFailed = "Could not load the full email. Close it and open it to try again.";

export class WrongKeyError extends Error {}

export type Connection = "ok" | "failed" | "wrong-key";

type Options = {
  api: InboxApi;
  draw: (screen: Screen) => void;
  leave: () => void; // a double tap on the first screen
  onConnection?: (connection: Connection) => void; // after every refresh
};

export type GlassesApp = ReturnType<typeof createApp>;

export function createApp({ api, draw, leave, onConnection }: Options) {
  let inbox: InboxState | null = null;
  let connectionFailed = false;
  let keyMissing = false;
  let actionFailed = ""; // e.g. "Could not clear", shown until the next refresh
  let tab: Tab = "mail";
  let tabsSelected = false; // the other tab is selected, and not an email or a to-do
  const selectedIds: Record<Tab, string | null> = { mail: null, todo: null };
  let open = false; // the selected email or to-do fills the screen
  let page = 0; // of the open email: 0 is the summary, then the full text
  let secondSelected = false; // in a question with two choices. The first one changes nothing.
  // The emails that "Clear all" is asking about, or null when it is not asking.
  let toClear: ClassifiedEmail[] | null = null;
  let loadingFrame = 0; // counts the steps of the moving dots
  const fullTexts = new Map<string, string>(); // by email id, so opening it again is instant

  function importantEmails(): ClassifiedEmail[] {
    return (inbox?.emails ?? []).filter((email) => email.classification.priority !== "low");
  }

  function idsOf(name: Tab): string[] {
    return name === "mail"
      ? importantEmails().map((email) => email.id)
      : (inbox?.todos ?? []).map((todo) => todo.emailId);
  }

  // New emails move the others, so we remember which one is selected, not its position.
  function selectedIndex(name: Tab): number {
    return Math.max(0, idsOf(name).indexOf(selectedIds[name] ?? ""));
  }

  function selectedEmail(): ClassifiedEmail | undefined {
    return tab === "mail" ? importantEmails()[selectedIndex("mail")] : undefined;
  }

  function selectedTodo(): Todo | undefined {
    return tab === "todo" ? inbox?.todos[selectedIndex("todo")] : undefined;
  }

  function pagesOf(email: ClassifiedEmail): string[] {
    return textPages(fullTexts.get(email.id) ?? null);
  }

  function isAdded(email: ClassifiedEmail): boolean {
    return inbox?.todos.some((todo) => todo.emailId === email.id) ?? false;
  }

  // True while we wait for the first answer, or for the first check after the server started.
  function isLoading(): boolean {
    if (keyMissing || connectionFailed) return false;
    if (inbox === null) return true;
    return inbox.updatedAt === null && !inbox.error && importantEmails().length === 0;
  }

  function currentTabs(): Tabs {
    const label = (name: Tab, title: string) => {
      const count = idsOf(name).length;
      const position = name === tab && count > 0 ? `${selectedIndex(name) + 1}/` : "";
      return `${title} ${position}${count}`;
    };
    return {
      open: tab,
      selected: tabsSelected || idsOf(tab).length === 0, // an empty tab has nothing else to select
      mail: label("mail", "Mail"),
      todo: label("todo", "To do"),
      problem: connectionFailed
        ? "No connection"
        : actionFailed || (inbox?.error ? "Last check failed" : ""),
    };
  }

  function currentScreen(): Screen {
    const now = Date.now();
    if (keyMissing) return messageScreen("Key needed", "Enter it in the app on your phone", now);
    if (inbox === null) {
      return connectionFailed
        ? messageScreen("Cannot reach the server", "Trying again every minute", now)
        : loadingScreen("Loading your emails", loadingFrame, now);
    }
    if (toClear) return confirmScreen(toClear.length, secondSelected, now);

    const tabs = currentTabs();
    const index = selectedIndex(tab);
    const isSelected = (row: number) => !tabsSelected && row === index;

    if (tab === "todo") {
      const todo = selectedTodo();
      if (!todo) return messageScreen("Nothing to do", "Open an email and tap to add its to-do", now, tabs);
      if (open) return todoScreen(todo, secondSelected, `${index + 1}/${inbox.todos.length}`, now);
      return listScreen(tabs, inbox.todos.map((row, i) => todoRow(row, isSelected(i), now)), index, now);
    }

    const email = selectedEmail();
    if (!email) {
      if (isLoading()) {
        return loadingFrame * dotMs < longWaitMs
          ? loadingScreen("Checking your emails", loadingFrame, now, tabs)
          : messageScreen("Nothing important so far", "Still checking the other emails", now, tabs);
      }
      return tabs.problem
        ? messageScreen(tabs.problem, "Important emails may be missing", now, tabs)
        : messageScreen("Nothing needs your attention", "", now, tabs);
    }
    if (open) {
      const pages = pagesOf(email);
      const status = isAdded(email) ? "Added" : actionFailed || "Tap to add";
      return emailScreen(email, pages, Math.min(page, pages.length), status, now);
    }
    return listScreen(tabs, importantEmails().map((row, i) => emailRow(row, isSelected(i), now)), index, now);
  }

  const redraw = () => draw(currentScreen());

  async function refresh() {
    actionFailed = "";
    try {
      inbox = await api.load();
      connectionFailed = false;
      keyMissing = false;
      closeIfGone();
    } catch (error) {
      if (error instanceof WrongKeyError) {
        keyMissing = true;
      } else {
        console.error("Loading failed:", error);
        connectionFailed = true;
      }
    }
    onConnection?.(keyMissing ? "wrong-key" : connectionFailed ? "failed" : "ok");
    redraw();
  }

  // What was open has left the list: go back instead of opening another one in its place.
  function closeIfGone() {
    if (!idsOf(tab).includes(selectedIds[tab] ?? "")) open = false;
  }

  // A swipe changes the choice, turns the page of the open email, or moves the selection.
  // Before the first row and after the last one comes the other tab, so nobody can miss it.
  function move(step: number) {
    if (toClear || (open && tab === "todo")) {
      secondSelected = step > 0;
      return;
    }
    if (open) {
      const email = selectedEmail();
      if (email) page = Math.max(0, Math.min(page + step, pagesOf(email).length));
      return;
    }
    const ids = idsOf(tab);
    if (tabsSelected && step < 0) return; // nothing is above the tabs
    const next = tabsSelected ? 0 : selectedIndex(tab) + step;
    tabsSelected = next < 0 || next >= ids.length;
    if (!tabsSelected) selectedIds[tab] = ids[next]!;
  }

  function tap() {
    if (toClear) {
      const emails = toClear;
      toClear = null;
      if (secondSelected) void change("Could not clear", () => api.clear(emails.map((email) => email.id)));
      return;
    }

    const email = selectedEmail();
    const todo = selectedTodo();
    if (open) {
      // Going back from an email needs a double tap, so a tap by accident does not close it.
      if (email && page === 0 && email.classification.todo && !isAdded(email)) {
        void change("Could not add", () => api.addTodo(email.id));
      }
      if (todo) {
        open = false;
        if (secondSelected) void change("Could not save", () => api.finishTodo(todo.emailId));
      }
      return;
    }

    if (tabsSelected || (!email && !todo)) {
      openTab(tab === "mail" ? "todo" : "mail");
      return;
    }
    openSelected();
  }

  function openTab(name: Tab) {
    toClear = null;
    open = false;
    tab = name;
    tabsSelected = false;
    selectedIds[name] = null; // start from the first row
  }

  function openSelected() {
    const id = idsOf(tab)[selectedIndex(tab)];
    if (id === undefined) return;
    open = true;
    page = 0;
    secondSelected = false;
    selectedIds[tab] = id;
    const email = selectedEmail();
    if (email) void loadText(email);
  }

  function pageStart(): number {
    return Math.floor(selectedIndex(tab) / rowsPerPage) * rowsPerPage;
  }

  // `row` is the position on the display, from 0 to 2.
  function openRow(row: number) {
    const id = idsOf(tab)[pageStart() + row];
    if (open || toClear || id === undefined) return;
    tabsSelected = false;
    selectedIds[tab] = id;
    openSelected();
  }

  // Shows the next three rows of a list, or the next page of an open email.
  function turnPage(step: 1 | -1) {
    if (open) return move(step);
    const id = idsOf(tab)[pageStart() + step * rowsPerPage];
    if (id === undefined) return;
    tabsSelected = false;
    selectedIds[tab] = id;
  }

  // What the controls next to the display need to know, on the website.
  function currentView() {
    const email = open ? selectedEmail() : undefined;
    const count = idsOf(tab).length;
    return {
      tab,
      canGoBack: open || toClear !== null,
      mailCount: idsOf("mail").length,
      todoCount: idsOf("todo").length,
      canAdd: email !== undefined && page === 0 && email.classification.todo !== "" && !isAdded(email),
      hasPrevious: !toClear && (open ? page > 0 : pageStart() > 0),
      hasNext: !toClear && (open ? email !== undefined && page < pagesOf(email).length : pageStart() + rowsPerPage < count),
    };
  }

  // Only the emails that the glasses show. One that arrives after the question stays.
  function askToClear() {
    const emails = importantEmails();
    if (emails.length === 0) return;
    toClear = emails;
    secondSelected = false;
  }

  // Sends a change to the server, which answers with the new lists.
  async function change(failure: string, send: () => Promise<InboxState>) {
    try {
      inbox = await send();
      actionFailed = "";
      closeIfGone();
    } catch (error) {
      console.error(`${failure}:`, error);
      await refresh(); // shows if the connection or the key is the problem
      actionFailed = failure;
    }
    redraw();
  }

  // Starts when the email opens, so the text is usually ready before the first swipe.
  async function loadText(email: ClassifiedEmail) {
    const known = fullTexts.get(email.id);
    if (known !== undefined && known !== loadingFailed) return;
    try {
      fullTexts.set(email.id, (await api.loadText(email.id)) || "This email has no text.");
    } catch (error) {
      console.error("Loading the full email failed:", error);
      fullTexts.set(email.id, loadingFailed); // opening the email again tries again
    }
    redraw();
  }

  // Moves the dots of the loading text.
  function animate() {
    if (!isLoading()) {
      loadingFrame = 0;
      return;
    }
    loadingFrame++;
    redraw();
    // Ask more often while loading, so the first emails appear soon after they are ready.
    if (inbox && loadingFrame % (5000 / dotMs) === 0) void refresh();
  }

  // A touch changes the state, and then the screen is drawn again.
  const touch = (action: () => void) => () => {
    action();
    redraw();
  };

  return {
    currentScreen,
    refresh,
    swipeUp: touch(() => move(-1)),
    swipeDown: touch(() => move(1)),
    tap: touch(tap),
    doubleTap: touch(() => {
      if (toClear) toClear = null;
      else if (open) open = false;
      else leave();
    }),
    askToClear: touch(askToClear),

    // With a mouse or a finger you can point at things. The glasses have only the gestures above.
    currentView,
    openTab: (name: Tab) => touch(() => openTab(name))(),
    openRow: (row: number) => touch(() => openRow(row))(),
    turnPage: (step: 1 | -1) => touch(() => turnPage(step))(),
    choose: (second: boolean) =>
      touch(() => {
        secondSelected = second;
        tap();
      })(),

    // Keeps the screen up to date. Returns a function that stops it.
    start() {
      void refresh();
      const dots = setInterval(animate, dotMs);
      const refreshing = setInterval(refresh, refreshSeconds * 1000);
      // Redraws when the minute changes, for the clock and the "5 min ago" texts.
      let minute: ReturnType<typeof setTimeout>;
      const tick = () => {
        redraw();
        minute = setTimeout(tick, 60_000 - (Date.now() % 60_000));
      };
      tick();
      return () => {
        clearInterval(dots);
        clearInterval(refreshing);
        clearTimeout(minute);
      };
    },
  };
}
