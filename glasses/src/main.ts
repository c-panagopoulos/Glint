import { OsEventTypeList, waitForEvenAppBridge } from "@evenrealities/even_hub_sdk";
import type { ClassifiedEmail, InboxState } from "@gmail-reader/shared";
import { createDisplay } from "./display.ts";
import { loadInbox, needsKey, WrongKeyError } from "./loadInbox.ts";
import { emailScreen, listScreen, messageScreen, type Screen } from "./screen.ts";

const refreshSeconds = 60;

let inbox: InboxState | null = null;
let connectionFailed = false;
let keyMissing = false;
let selectedId: string | null = null;
let open = false;

function importantEmails(): ClassifiedEmail[] {
  return (inbox?.emails ?? []).filter((email) => email.classification.priority !== "low");
}

// New emails move the others, so we remember which email is selected, not its position.
function selectedIndex(emails: ClassifiedEmail[]): number {
  return Math.max(0, emails.findIndex((email) => email.id === selectedId));
}

function currentScreen(): Screen {
  if (keyMissing) return messageScreen("Key needed", "Enter it in the app on your phone");
  if (inbox === null) {
    return connectionFailed
      ? messageScreen("Cannot reach the server", "Trying again every minute")
      : messageScreen("Loading your emails");
  }

  const emails = importantEmails();
  const problem = connectionFailed ? "No connection" : inbox.error ? "Last check failed" : "";
  if (emails.length === 0) {
    if (problem) return messageScreen(problem, "Important emails may be missing");
    if (inbox.updatedAt === null) return messageScreen("Checking your emails");
    return messageScreen("Nothing needs your attention");
  }

  const index = selectedIndex(emails);
  const email = emails[index]!;
  return open && email.id === selectedId
    ? emailScreen(emails, index, email, Date.now())
    : listScreen(emails, index, problem);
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
  draw(currentScreen());
}

function move(step: number) {
  const emails = importantEmails();
  const next = emails[selectedIndex(emails) + step];
  if (next) selectedId = next.id;
}

function toggleOpen() {
  const emails = importantEmails();
  const email = emails[selectedIndex(emails)];
  if (!email) return;
  open = !(open && email.id === selectedId);
  selectedId = email.id;
}

bridge.onEvenHubEvent((event) => {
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
      toggleOpen();
      break;
    case OsEventTypeList.DOUBLE_CLICK_EVENT:
      if (open) open = false;
      else void bridge.shutDownPageContainer(1); // asks the user before it closes
      break;
    case OsEventTypeList.FOREGROUND_ENTER_EVENT:
      void refresh(); // the user came back to the app
      return;
    default:
      return;
  }
  draw(currentScreen());
});

await refresh();
setInterval(refresh, refreshSeconds * 1000);
