import type { Screen } from "../game/screens";
import type { Vector } from "../game/state";

/** The on-screen thumb control. */
export interface Stick {
  pointerId: number;
  originX: number;
  originY: number;
  x: number;
  y: number;
}

export const STICK = { deadZone: 6, fullAt: 24, followBeyond: 40 };

export const startStick = (pointerId: number, x: number, y: number): Stick => ({ pointerId, originX: x, originY: y, x, y });

export function dragStick(stick: Stick, x: number, y: number): Stick {
  const dx = x - stick.originX;
  const dy = y - stick.originY;
  const distance = Math.hypot(dx, dy);
  if (distance <= STICK.followBeyond) return { ...stick, x, y };
  return {
    ...stick,
    x,
    y,
    originX: x - (dx / distance) * STICK.followBeyond,
    originY: y - (dy / distance) * STICK.followBeyond,
  };
}

export function movementFrom(keys: ReadonlySet<string>, stick: Stick | null): Vector {
  const held = (...names: string[]) => (names.some((n) => keys.has(n)) ? 1 : 0);
  let x = held("arrowright", "d") - held("arrowleft", "a");
  let y = held("arrowdown", "s") - held("arrowup", "w");
  if (stick) {
    const dx = stick.x - stick.originX;
    const dy = stick.y - stick.originY;
    const distance = Math.hypot(dx, dy);
    if (distance > STICK.deadZone) {
      x = dx / Math.max(distance, STICK.fullAt);
      y = dy / Math.max(distance, STICK.fullAt);
    }
  }
  const length = Math.hypot(x, y);
  return length > 1 ? { x: x / length, y: y / length } : { x, y };
}

export type Command = "start" | "pause" | "resume" | "mute" | { choose: number };

export function commandForKey(screen: Screen, key: string): Command | null {
  const confirm = key === "enter" || key === " ";
  const pauseKey = key === "p" || key === "escape";
  if (key === "m" && screen !== "pick" && screen !== "over") return "mute";
  switch (screen) {
    case "title":
    case "over":
      return confirm ? "start" : null;
    case "play":
      return pauseKey ? "pause" : null;
    case "pause":
      return confirm || pauseKey ? "resume" : null;
    case "pick":
      return ["1", "2", "3"].includes(key) ? { choose: Number(key) - 1 } : null;
  }
}
