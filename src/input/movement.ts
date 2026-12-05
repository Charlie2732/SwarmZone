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

export type Command = "start" | "title" | "pause" | "resume" | "mute" | "music" | "swap" | "new" | "guide" | "awards" | "fullscreen" | { page: number } | { power: number } | { choose: number } | { hero: number } | { turn: number };

export function commandForKey(screen: Screen, key: string): Command | null {
  const confirm = key === "enter" || key === " ";
  const pauseKey = key === "p" || key === "escape";
  const settings = screen === "title" || screen === "play" || screen === "pause";
  if (settings && key === "m") return "mute";
  if (settings && key === "n") return "music";
  if ((screen === "title" || screen === "pause") && key === "f") return "fullscreen";
  const number = (count: number): Command | null => {
    const value = Number(key);
    return key.length === 1 && value >= 1 && value <= count ? { choose: value - 1 } : null;
  };
  if (screen === "title" && (key === "arrowleft" || key === "arrowright")) return { turn: key === "arrowleft" ? -1 : 1 };
  if ((screen === "over" || screen === "won") && key === "f") return "title";
  if (screen === "play" && key === "e") return "swap";
  if (screen === "cleared" && ["1", "2", "3"].includes(key)) return { power: Number(key) - 1 };
  if (screen === "title" && key === "g") return "guide";
  if (screen === "title" && key === "u") return "awards";
  if (screen === "title" && key === "r") return "new";
  if (screen === "unlock") return key === "escape" ? "title" : confirm ? "start" : null;
  if (screen === "awards") return key === "escape" || confirm ? "title" : null;
  if (screen === "guide") {
    if (key === "escape") return "title";
    if (key === "arrowleft") return { page: -1 };
    return key === "arrowright" || confirm ? { page: 1 } : null;
  }
  switch (screen) {
    case "splash":
      return null;
    case "title":
    case "over":
    case "won":
    case "cleared":
      return confirm ? "start" : null;
    case "play":
      return pauseKey ? "pause" : null;
    case "pause":
      return confirm || pauseKey ? "resume" : null;
    case "pick":
      return number(3);
  }
}
