import { OsEventTypeList, waitForEvenAppBridge } from "@evenrealities/even_hub_sdk";
import type { ClassifiedEmail, InboxState } from "@gmail-reader/shared";
import { clearAllItem, createDisplay } from "./display.ts";
import { clearEmails, loadFullText, loadInbox, needsKey, WrongKeyError } from "./loadInbox.ts";
import {
  confirmScreen,
  emailPages,
  emailScreen,
  listScreen,
  loadingScreen,
  messageScreen,
  type Screen,
} from "./screen.ts";

const refreshSeconds = 60;
const dotMs = 500;
const longWaitMs = 30_000; // after this, the loading text says what we know so far

let inbox: InboxState | null = null;
let connectionFailed = false;
let keyMissing = false;
let clearingFailed = false;
let selectedId: string | null = null;
let open = false;
let loadingFrame = 0; // counts the steps of the moving dots
// The emails that "Clear all" is asking about, or null when it is not asking.
let toClear: ClassifiedEmail[] | null = null;
let clearSelected = false; // Cancel is selected first, so an accidental tap clears nothing
let page = 0; // of the open email: 0 is the summary, then the full text
const loadingFailed = "Could not load the full email. Close it and open it to try again.";
const fullTexts = new Map<string, string>(); // by email id, so opening it again is instant

function importantEmails(): ClassifiedEmail[] {
  return (inbox?.emails ?? []).filter((email) => email.classification.priority !== "low");
}

// New emails move the others, so we remember which email is selected, not its position.
function selectedIndex(emails: ClassifiedEmail[]): number {
  return Math.max(0, emails.findIndex((email) => email.id === selectedId));
}

function pagesOf(email: ClassifiedEmail): string[] {
  return emailPages(email, fullTexts.get(email.id) ?? null, Date.now());
}

// True while we wait for the first answer, or for the first check after the server started.
function isLoading(): boolean {
  if (keyMissing || connectionFailed) return false;
  if (inbox === null) return true;
  return inbox.updatedAt === null && !inbox.error && importantEmails().length === 0;
}

function currentScreen(): Screen {
  const now = Date.now();
  if (keyMissing) return messageScreen("Key needed", "Enter it in the app on your phone", now);
  if (isLoading()) {
    return loadingFrame * dotMs < longWaitMs
      ? loadingScreen(inbox ? "Checking your emails" : "Loading your emails", loadingFrame, now)
      : messageScreen("Nothing important so far", "Still checking the other emails", now);
  }
  if (inbox === null) {
    return messageScreen("Cannot reach the server", "Trying again every minute", now);
  }
  if (toClear) return confirmScreen(toClear.length, clearSelected, now);

  const emails = importantEmails();
  const problem = connectionFailed
    ? "No connection"
    : clearingFailed ? "Could not clear" : inbox.error ? "Last check failed" : "";
  if (emails.length === 0) {
    if (problem) return messageScreen(problem, "Important emails may be missing", now);
    return messageScreen("Nothing needs your attention", "", now);
  }

  const index = selectedIndex(emails);
  const email = emails[index]!;
  if (!open || email.id !== selectedId) return listScreen(emails, index, problem, now);

  const pages = pagesOf(email);
  return emailScreen(email, pages, Math.min(page, pages.length - 1), now);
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
  clearingFailed = false;
  try {
    if (needsKey && !key) throw new WrongKeyError();
    inbox = await loadInbox(key);
    connectionFailed = false;
    keyMissing = false;
    // The open email is gone: go back to the list instead of opening another one.
    if (!importantEmails().some((email) => email.id === selectedId)) open = false;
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

function selectedEmail(): ClassifiedEmail | undefined {
  const emails = importantEmails();
  return emails[selectedIndex(emails)];
}

// A swipe turns the page of the open email, or moves the selection in the list.
function move(step: number) {
  if (toClear) {
    clearSelected = step > 0;
    return;
  }
  if (open) {
    const email = selectedEmail();
    if (email) page = Math.max(0, Math.min(page + step, pagesOf(email).length - 1));
    return;
  }
  const emails = importantEmails();
  const next = emails[selectedIndex(emails) + step];
  if (next) selectedId = next.id;
}

// A tap only opens. Going back needs a double tap, so an accidental tap does not close the email.
function openSelected() {
  const email = selectedEmail();
  if (!email || open) return;
  open = true;
  page = 0;
  selectedId = email.id;
  void loadText(email);
}

// Only the emails that the glasses show. One that arrives after the question stays.
function askToClear() {
  const emails = importantEmails();
  if (emails.length === 0) return;
  toClear = emails;
  clearSelected = false;
}

async function clearAll(emails: ClassifiedEmail[]) {
  try {
    inbox = await clearEmails(emails, key);
    clearingFailed = false;
    open = false;
  } catch (error) {
    console.error("Clearing failed:", error);
    await refresh(); // shows if the connection or the key is the problem
    clearingFailed = true;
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
      if (toClear) {
        if (clearSelected) void clearAll(toClear);
        toClear = null;
      } else {
        openSelected();
      }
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
