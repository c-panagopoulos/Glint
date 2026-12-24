import { OsEventTypeList, waitForEvenAppBridge } from "@evenrealities/even_hub_sdk";
import { createApp, type Connection } from "./app.ts";
import { clearAllItem, createDisplay } from "./display.ts";
import { createInboxApi, needsKey } from "./loadInbox.ts";
import { loadingScreen } from "./screen.ts";

// Connects the app to the glasses and to the page on the phone.

const bridge = await waitForEvenAppBridge();
const draw = await createDisplay(bridge, loadingScreen("Loading your emails", 0, Date.now()));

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
  await app.refresh();
});

function showConnection(connection: Connection) {
  keyForm.hidden = connection !== "wrong-key";
  status.textContent = {
    ok: "Running on your glasses.",
    failed: "Cannot reach your server.",
    "wrong-key": key ? "The server did not accept this key." : "Enter the key of your server.",
  }[connection];
}

const app = createApp({
  api: createInboxApi(() => key),
  draw: (screen) => void draw(screen),
  leave: () => void bridge.shutDownPageContainer(1), // asks the user before it closes
  onConnection: showConnection,
});

bridge.onEvenHubEvent((event) => {
  if (event.menuItemClickEvent?.itemID === clearAllItem) {
    app.askToClear();
    return;
  }

  const touch = event.textEvent ?? event.sysEvent;
  if (!touch) return;

  // A tap has number 0, which arrives as "no event type".
  switch (touch.eventType ?? OsEventTypeList.CLICK_EVENT) {
    case OsEventTypeList.SCROLL_TOP_EVENT:
      app.swipeUp();
      break;
    case OsEventTypeList.SCROLL_BOTTOM_EVENT:
      app.swipeDown();
      break;
    case OsEventTypeList.CLICK_EVENT:
      app.tap();
      break;
    case OsEventTypeList.DOUBLE_CLICK_EVENT:
      app.doubleTap();
      break;
    case OsEventTypeList.FOREGROUND_ENTER_EVENT:
      void app.refresh(); // the user came back to the app
      break;
  }
});

app.start();
