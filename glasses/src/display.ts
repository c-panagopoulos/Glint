import {
  CreateStartUpPageContainer,
  MenuContainerProperty,
  MenuItemProperty,
  RebuildPageContainer,
  StartUpPageCreateResult,
  TextContainerProperty,
  TextContainerUpgrade,
  type EvenAppBridge,
} from "@evenrealities/even_hub_sdk";
import { frameBorder, framePadding, type Area, type Screen } from "./screen.ts";

// The menu that opens with tap and hold.
export const clearAllItem = 1;
const menuObject = new MenuContainerProperty({
  menuItems: [new MenuItemProperty({ itemID: clearAllItem, itemName: "Clear all" })],
});

function toPage(screen: Screen) {
  return {
    containerTotalNum: screen.length,
    menuObject,
    textObject: screen.map(
      (area, i) =>
        new TextContainerProperty({
          containerID: i + 1,
          containerName: area.name,
          xPosition: area.x,
          yPosition: area.y,
          width: area.width,
          height: area.height,
          content: area.content || " ",
          textColor: area.brightness,
          // The SDK has no lines, but a border around almost nothing looks like one.
          ...(area.kind === "line" && { borderWidth: 1, borderColor: 8 }),
          ...(area.kind === "frame" && {
            borderWidth: frameBorder,
            borderColor: 15,
            borderRadius: 8,
            paddingLength: framePadding,
          }),
          // Exactly one area must receive the touches.
          isEventCapture: area.name === "touch" ? 1 : 0,
        }),
    ),
  };
}

function sameLayout(a: Screen, b: Screen): boolean {
  return (
    a.length === b.length &&
    a.every((area, i) => {
      const other = b[i]!;
      return (
        area.name === other.name &&
        area.x === other.x &&
        area.y === other.y &&
        area.width === other.width &&
        area.height === other.height
      );
    })
  );
}

function sameArea(a: Area, b: Area): boolean {
  return a.content === b.content && a.brightness === b.brightness;
}

// Returns a function that draws a screen. Everything travels over Bluetooth, so when only
// some text changed it sends only that, and not the whole page.
export async function createDisplay(bridge: EvenAppBridge, first: Screen) {
  const result = await bridge.createStartUpPageContainer(new CreateStartUpPageContainer(toPage(first)));
  if (result !== StartUpPageCreateResult.success) {
    throw new Error(`The glasses refused the page (code ${result})`);
  }
  let shown: Screen | null = first; // null = we do not know, so send everything

  async function send(next: Screen) {
    if (shown === null || !sameLayout(shown, next)) {
      const ok = await bridge.rebuildPageContainer(new RebuildPageContainer(toPage(next)));
      shown = ok ? next : null;
      if (!ok) console.warn("The glasses did not accept the page");
      return;
    }

    for (const [i, area] of next.entries()) {
      if (sameArea(area, shown[i]!)) continue;
      const ok = await bridge.textContainerUpgrade(
        new TextContainerUpgrade({
          containerID: i + 1,
          containerName: area.name,
          content: area.content || " ",
          textColor: area.brightness,
        }),
      );
      if (!ok) {
        console.warn(`The glasses did not accept the ${area.name}`);
        shown = null;
        return;
      }
    }
    shown = next;
  }

  // One drawing at a time. If more arrive meanwhile, only the newest one matters.
  let waiting: Screen | null = null;
  let busy = false;
  return async function draw(next: Screen) {
    waiting = next;
    if (busy) return;
    busy = true;
    while (waiting) {
      const screen: Screen = waiting;
      waiting = null;
      try {
        await send(screen);
      } catch (error) {
        shown = null;
        console.error("Drawing failed:", error);
      }
    }
    busy = false;
  };
}
