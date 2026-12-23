import {
  CreateStartUpPageContainer,
  StartUpPageCreateResult,
  TextContainerProperty,
  TextContainerUpgrade,
  type EvenAppBridge,
} from "@evenrealities/even_hub_sdk";
import { display, markerWidth, type Screen } from "./screen.ts";

// Three text areas on the glasses. Exactly one of them must receive the touch events.
const { width, height, lineHeight } = display;
const areas = {
  header: { containerID: 1, xPosition: 0, yPosition: 0, width, height: lineHeight + 6, textColor: 2, isEventCapture: 0 },
  marker: { containerID: 2, xPosition: 0, yPosition: lineHeight + 6, width: markerWidth, height: height - lineHeight - 6, isEventCapture: 0 },
  body: { containerID: 3, xPosition: markerWidth, yPosition: lineHeight + 6, width: width - markerWidth, height: height - lineHeight - 6, isEventCapture: 1 },
};
const names = ["header", "marker", "body"] as const;

// Returns a function that draws a screen. It sends only the areas that changed, because
// everything travels to the glasses over Bluetooth.
export async function createDisplay(bridge: EvenAppBridge, first: Screen) {
  let shown = first;
  const result = await bridge.createStartUpPageContainer(
    new CreateStartUpPageContainer({
      containerTotalNum: names.length,
      textObject: names.map(
        (name) =>
          new TextContainerProperty({ ...areas[name], containerName: name, content: first[name] || " " }),
      ),
    }),
  );
  if (result !== StartUpPageCreateResult.success) {
    throw new Error(`The glasses refused the page (code ${result})`);
  }

  async function send(next: Screen) {
    for (const name of names) {
      if (next[name] === shown[name]) continue;
      const ok = await bridge.textContainerUpgrade(
        new TextContainerUpgrade({
          containerID: areas[name].containerID,
          containerName: name,
          content: next[name] || " ",
        }),
      );
      // Remember only what really arrived, so a failed part is sent again next time.
      if (ok) shown = { ...shown, [name]: next[name] };
      else console.warn(`The glasses did not accept the ${name}`);
    }
  }

  // One drawing at a time, in order: fast swipes must not mix two screens.
  let queue = Promise.resolve();
  return function draw(next: Screen) {
    queue = queue.then(() => send(next)).catch((error) => console.error("Drawing failed:", error));
  };
}
