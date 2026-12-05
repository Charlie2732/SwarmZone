import type { Screen } from "../game/screens";
import type { Vector, View } from "../game/state";
import { commandForTap } from "../render/layout";
import { commandForKey, dragStick, movementFrom, startStick, type Command, type Stick } from "./movement";

export interface ControlHooks {
  screen(): Screen;
  view(): View;
  cardCount(): number;
  command(command: Command): void;
  /** Any tap or key press. */
  gesture(): void;
}

/** Connects keyboard, touch and mouse to the game. */
export function createControls(canvas: HTMLCanvasElement, hooks: ControlHooks) {
  const keys = new Set<string>();
  let stick: Stick | null = null;
  /** The finger that asked for full screen: browsers allow it only when the finger lifts. */
  let lifting: number | null = null;

  const point = (e: PointerEvent): Vector => {
    const view = hooks.view();
    return { x: (e.clientX / innerWidth) * view.width, y: (e.clientY / innerHeight) * view.height };
  };

  addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    hooks.gesture();
    const key = e.key.toLowerCase();
    if (key.startsWith("arrow") || key === " ") e.preventDefault();
    keys.add(key);
    const command = e.repeat ? null : commandForKey(hooks.screen(), key);
    if (command) hooks.command(command);
  });
  addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
  addEventListener("blur", () => keys.clear());

  canvas.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    hooks.gesture();
    const p = point(e);
    const command = commandForTap(hooks.screen(), p, hooks.view(), hooks.cardCount());
    if (command === "steer") {
      if (stick) return;
      stick = startStick(e.pointerId, p.x, p.y);
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        // steering works without capture
      }
    } else if (command === "fullscreen" && e.pointerType !== "mouse") {
      lifting = e.pointerId;
    } else if (command) {
      hooks.command(command);
    }
  });
  canvas.addEventListener("pointermove", (e) => {
    if (stick?.pointerId !== e.pointerId) return;
    const p = point(e);
    stick = dragStick(stick, p.x, p.y);
  });
  for (const type of ["pointerup", "pointercancel"] as const) {
    canvas.addEventListener(type, (e) => {
      // on touch screens the browser only unlocks sound when the finger lifts
      hooks.gesture();
      if (lifting === e.pointerId) {
        lifting = null;
        if (type === "pointerup") hooks.command("fullscreen");
      }
      if (stick?.pointerId === e.pointerId) stick = null;
    });
  }
  canvas.addEventListener("contextmenu", (e) => e.preventDefault());

  return {
    movement: (): Vector => movementFrom(keys, stick),
    stick: (): Stick | null => stick,
    /** Forgets held keys and thumb, so nothing keeps moving after a menu. */
    release() {
      keys.clear();
      stick = null;
    },
  };
}
