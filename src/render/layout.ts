import type { Screen } from "../game/screens";
import type { Vector, View } from "../game/state";
import type { Command } from "../input/movement";

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Converts the window size to game units: the short side is 360 units. */
export function viewFor(cssWidth: number, cssHeight: number, pixelRatio: number): View & { scale: number } {
  const width = Math.max(cssWidth, 1);
  const height = Math.max(cssHeight, 1);
  const unit = Math.max(Math.min(width, height) / 360, 0.6);
  return { width: width / unit, height: height / unit, scale: unit * pixelRatio };
}

const BUTTON = 36;
const BUTTON_TOP = 54;

export const pauseButton = (view: View): Rect => ({ x: view.width - BUTTON - 8, y: BUTTON_TOP, w: BUTTON, h: BUTTON });

export const soundButton = (view: View): Rect => ({ x: view.width - 2 * BUTTON - 16, y: BUTTON_TOP, w: BUTTON, h: BUTTON });

export const musicButton = (view: View): Rect => ({ x: view.width - 3 * BUTTON - 24, y: BUTTON_TOP, w: BUTTON, h: BUTTON });

export function cardRects(view: View, count: number): Rect[] {
  const wide = view.width > view.height;
  const gap = 12;
  const w = wide ? Math.min(200, (view.width - 60) / 3) : Math.min(310, view.width - 40);
  const h = wide ? 120 : 92;
  const top = wide ? view.height / 2 - 40 : view.height / 2 - (3 * h + 2 * gap) / 2 + 20;
  return Array.from({ length: count }, (_, i) =>
    wide
      ? { x: view.width / 2 - (w * count + gap * (count - 1)) / 2 + i * (w + gap), y: top, w, h }
      : { x: (view.width - w) / 2, y: top + i * (h + gap), w, h },
  );
}

/** The two figures on the title screen. */
export function heroRects(view: View): Rect[] {
  return [-100, 8].map((dx) => ({ x: view.width / 2 + dx, y: view.height / 2 - 65, w: 92, h: 84 }));
}

/** "Change figure" on the result screens. */
export const heroButton = (view: View): Rect => ({ x: view.width / 2 - 80, y: view.height / 2 + 112, w: 160, h: 36 });

/** Weapon cards: a column in portrait, rows of three in landscape. */
export function gridRects(view: View, count: number): Rect[] {
  const wide = view.width > view.height;
  const gap = 10;
  const columns = wide ? Math.min(3, count) : 1;
  const rows = Math.ceil(count / columns);
  const w = wide ? Math.min(200, (view.width - 60) / 3) : Math.min(310, view.width - 40);
  const h = wide ? 96 : Math.min(70, (view.height - 150) / rows - gap);
  const total = rows * h + (rows - 1) * gap;
  const top = Math.max(110, view.height / 2 - total / 2 + 30);
  const left = view.width / 2 - (columns * w + (columns - 1) * gap) / 2;
  return Array.from({ length: count }, (_, i) => ({
    x: left + (i % columns) * (w + gap),
    y: top + Math.floor(i / columns) * (h + gap),
    w,
    h,
  }));
}

export const contains = (r: Rect, p: Vector): boolean => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

/** What a tap or click means. "steer" starts the thumb control. */
export function commandForTap(screen: Screen, p: Vector, view: View, cards: number): Command | "steer" | null {
  const sound = screen === "title" || screen === "play" || screen === "pause";
  if (sound && contains(soundButton(view), p)) return "mute";
  if (sound && contains(musicButton(view), p)) return "music";
  switch (screen) {
    case "splash":
      return null;
    case "title": {
      const hero = heroRects(view).findIndex((r) => contains(r, p));
      return hero < 0 ? "start" : { hero };
    }
    case "over":
    case "won":
      return contains(heroButton(view), p) ? "title" : "start";
    case "cleared":
      return "start";
    case "pause":
      return "resume";
    case "play":
      return contains(pauseButton(view), p) ? "pause" : "steer";
    case "arm":
    case "unlock":
    case "pick": {
      const rects = screen === "pick" ? cardRects(view, cards) : gridRects(view, cards);
      const index = rects.findIndex((r) => contains(r, p));
      return index < 0 ? null : { choose: index };
    }
  }
}
