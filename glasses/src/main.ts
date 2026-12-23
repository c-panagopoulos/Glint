import { OsEventTypeList, waitForEvenAppBridge } from "@evenrealities/even_hub_sdk";
import type { ClassifiedEmail, InboxState, Todo } from "@gmail-reader/shared";
import { clearAllItem, createDisplay } from "./display.ts";
import {
  addTodo,
  clearEmails,
  finishTodo,
  loadFullText,
  loadInbox,
  needsKey,
  WrongKeyError,
} from "./loadInbox.ts";
import {
  confirmScreen,
  emailRow,
  emailScreen,
  listScreen,
  loadingScreen,
  messageScreen,
  textPages,
  todoRow,
  todoScreen,
  type Screen,
  type Tab,
  type Tabs,
} from "./screen.ts";

const refreshSeconds = 60;
const dotMs = 500;
const longWaitMs = 30_000; // after this, the loading text says what we know so far

let inbox: InboxState | null = null;
let connectionFailed = false;
let keyMissing = false;
let actionFailed = ""; // e.g. "Could not clear", shown until the next refresh
let tab: Tab = "mail";
let tabsSelected = false; // the top row is selected, and not an email or a to-do
const selectedIds: Record<Tab, string | null> = { mail: null, todo: null };
let open = false; // the selected email or to-do fills the screen
let page = 0; // of the open email: 0 is the summary, then the full text
let secondSelected = false; // in a question with two choices. The first one changes nothing.
// The emails that "Clear all" is asking about, or null when it is not asking.
let toClear: ClassifiedEmail[] | null = null;
let loadingFrame = 0; // counts the steps of the moving dots
const loadingFailed = "Could not load the full email. Close it and open it to try again.";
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
    const position = name === tab && !tabsSelected && count > 0 ? `${selectedIndex(name) + 1}/` : "";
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
  const index = tabsSelected ? -1 : selectedIndex(tab);

  if (tab === "todo") {
    const todo = selectedTodo();
    if (!todo) return messageScreen("Nothing to do", "Open an email and tap to add its to-do", now, tabs);
    if (open) return todoScreen(todo, secondSelected, `${index + 1}/${inbox.todos.length}`, now);
    return listScreen(tabs, inbox.todos.map((row, i) => todoRow(row, i === index, now)), index, now);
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
  return listScreen(tabs, importantEmails().map((row, i) => emailRow(row, i === index, now)), index, now);
}

const bridge = await waitForEvenAppBridge();
const draw = await createDisplay(bridge, currentScreen());

const status = document.getElementById("status")!;
const keyForm = document.getElementById("key-form") as HTMLFormElement;
const keyInput = document.getElementById("key") as HTMLInputElement;

// The key is typed once on the phone and kept by the Even app. It is not in the package,
// because the package is uploaded to Even.
let key = needsKey ? await bridge.getLocalStorage("apiKey") : "";

keyForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  key = keyInput.value.trim();
  keyInput.value = "";
  await bridge.setLocalStorage("apiKey", key);
  await refresh();
});

async function refresh() {
  actionFailed = "";
  try {
    if (needsKey && !key) throw new WrongKeyError();
    inbox = await loadInbox(key);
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
  keyForm.hidden = !keyMissing;
  status.textContent = keyMissing
    ? key ? "The server did not accept this key." : "Enter the key of your server."
    : connectionFailed ? "Cannot reach your server." : "Running on your glasses.";
  void draw(currentScreen());
}

// What was open has left the list: go back instead of opening another one in its place.
function closeIfGone() {
  if (!idsOf(tab).includes(selectedIds[tab] ?? "")) open = false;
}

// A swipe changes the choice, turns the page of the open email, or moves the selection.
// Above the first row of the list are the tabs.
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
  const next = tabsSelected ? step - 1 : selectedIndex(tab) + step;
  if (next < 0) {
    tabsSelected = true;
  } else if (next < ids.length) {
    tabsSelected = false;
    selectedIds[tab] = ids[next]!;
  }
}

function tap() {
  if (toClear) {
    const emails = toClear;
    toClear = null;
    if (secondSelected) void change("Could not clear", () => clearEmails(emails, key));
    return;
  }

  const email = selectedEmail();
  const todo = selectedTodo();
  if (open) {
    // Going back from an email needs a double tap, so a tap by accident does not close it.
    if (email && page === 0 && email.classification.todo && !isAdded(email)) {
      void change("Could not add", () => addTodo(email, key));
    }
    if (todo) {
      open = false;
      if (secondSelected) void change("Could not save", () => finishTodo(todo, key));
    }
    return;
  }

  if (tabsSelected || (!email && !todo)) {
    tab = tab === "mail" ? "todo" : "mail";
    tabsSelected = true; // another tap goes back
    return;
  }
  open = true;
  page = 0;
  secondSelected = false;
  selectedIds[tab] = idsOf(tab)[selectedIndex(tab)]!;
  if (email) void loadText(email);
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
  void draw(currentScreen());
}

// Starts when the email opens, so the text is usually ready before the first swipe.
async function loadText(email: ClassifiedEmail) {
  const known = fullTexts.get(email.id);
  if (known !== undefined && known !== loadingFailed) return;
  try {
    fullTexts.set(email.id, (await loadFullText(email, key)) || "This email has no text.");
  } catch (error) {
    console.error("Loading the full email failed:", error);
    fullTexts.set(email.id, loadingFailed); // opening the email again tries again
  }
  void draw(currentScreen());
}

bridge.onEvenHubEvent((event) => {
  if (event.menuItemClickEvent?.itemID === clearAllItem) {
    askToClear();
    void draw(currentScreen());
    return;
  }

  const touch = event.textEvent ?? event.sysEvent;
  if (!touch) return;

  // A tap has number 0, which arrives as "no event type".
  switch (touch.eventType ?? OsEventTypeList.CLICK_EVENT) {
    case OsEventTypeList.SCROLL_TOP_EVENT:
      move(-1);
      break;
    case OsEventTypeList.SCROLL_BOTTOM_EVENT:
      move(1);
      break;
    case OsEventTypeList.CLICK_EVENT:
      tap();
      break;
    case OsEventTypeList.DOUBLE_CLICK_EVENT:
      if (toClear) toClear = null;
      else if (open) open = false;
      else void bridge.shutDownPageContainer(1); // asks the user before it closes
      break;
    case OsEventTypeList.FOREGROUND_ENTER_EVENT:
      void refresh(); // the user came back to the app
      return;
    default:
      return;
  }
  void draw(currentScreen());
});

setInterval(() => {
  if (!isLoading()) {
    loadingFrame = 0;
    return;
  }
  loadingFrame++;
  void draw(currentScreen());
  // Ask more often while loading, so the first emails appear soon after they are ready.
  if (inbox && loadingFrame % (5000 / dotMs) === 0) void refresh();
}, dotMs);

await refresh();
setInterval(refresh, refreshSeconds * 1000);

// Redraws when the minute changes, for the clock and the "5 min ago" texts.
function tick() {
  void draw(currentScreen());
  setTimeout(tick, 60_000 - (Date.now() % 60_000));
}
tick();
