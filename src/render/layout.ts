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

/** The title screen has no top bar and no pause button, so there they move up into the corner. */
export const soundButton = (view: View, onTitle = false): Rect =>
  ({ x: view.width - (onTitle ? BUTTON + 10 : 2 * BUTTON + 16), y: onTitle ? 10 : BUTTON_TOP, w: BUTTON, h: BUTTON });

export const musicButton = (view: View, onTitle = false): Rect =>
  ({ x: view.width - (onTitle ? 2 * BUTTON + 20 : 3 * BUTTON + 24), y: onTitle ? 10 : BUTTON_TOP, w: BUTTON, h: BUTTON });

/** On the title beside the music button; on pause where the pause button sits during play. */
export const fullscreenButton = (view: View, onTitle = false): Rect =>
  onTitle ? { x: view.width - 3 * BUTTON - 32, y: 10, w: BUTTON, h: BUTTON } : pauseButton(view);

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

/** The three figures on the title screen. */
export function heroRects(view: View): Rect[] {
  return [-170, -54, 62].map((dx) => ({ x: view.width / 2 + dx, y: view.height / 2 - 58, w: 108, h: 134 }));
}

/** "Change figure" on the result screens. */
export const heroButton = (view: View): Rect => ({ x: view.width / 2 - 80, y: view.height / 2 + 112, w: 160, h: 36 });

/** Opens the guide, top left on the title. */
export const guideButton: Rect = { x: 10, y: 10, w: 84, h: 36 };

/** On the title when a round has been saved. */
export function continueButtons(view: View): { resume: Rect; fresh: Rect } {
  const y = view.height / 2 + 86;
  return { resume: { x: view.width / 2 - 170, y, w: 218, h: 40 }, fresh: { x: view.width / 2 + 56, y, w: 114, h: 40 } };
}

/** Along the bottom of the screen that shows the unlocked figure. */
export function unlockButtons(view: View): { play: Rect; menu: Rect } {
  const [play, menu] = [-165, 5].map((dx) => ({ x: view.width / 2 + dx, y: view.height - 52, w: 160, h: 40 }));
  return { play: play!, menu: menu! };
}

/** Opens the awards, beside the guide. */
export const awardsButton: Rect = { x: 102, y: 10, w: 84, h: 36 };

/** Along the bottom of the guide. */
export function guideButtons(view: View): { previous: Rect; back: Rect; next: Rect } {
  const [previous, back, next] = [-158, -51, 56].map((dx) => ({ x: view.width / 2 + dx, y: view.height - 52, w: 102, h: 40 }));
  return { previous: previous!, back: back!, next: next! };
}

/** Switches boss weapon during play, under the right thumb. */
export const swapButton = (view: View): Rect => ({ x: view.width - 78, y: view.height - 78, w: 66, h: 66 });

/** The boss weapons to choose from when a stage is cleared. */
export function powerRects(view: View, count: number): Rect[] {
  const gap = 8;
  const w = Math.min(104, (view.width - 24 - gap * (count - 1)) / count);
  const left = view.width / 2 - (w * count + gap * (count - 1)) / 2;
  return Array.from({ length: count }, (_, i) => ({ x: left + i * (w + gap), y: view.height / 2 + 100, w, h: 52 }));
}

export const contains = (r: Rect, p: Vector): boolean => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

/** What a tap or click means. "steer" starts the thumb control. */
export function commandForTap(screen: Screen, p: Vector, view: View, cards: number): Command | "steer" | null {
  const sound = screen === "title" || screen === "play" || screen === "pause";
  if (sound && contains(soundButton(view, screen === "title"), p)) return "mute";
  if (sound && contains(musicButton(view, screen === "title"), p)) return "music";
  if ((screen === "title" || screen === "pause") && contains(fullscreenButton(view, screen === "title"), p)) return "fullscreen";
  switch (screen) {
    case "splash":
      return null;
    case "guide": {
      const { previous, back, next } = guideButtons(view);
      if (contains(back, p)) return "title";
      if (contains(previous, p)) return { page: -1 };
      return contains(next, p) ? { page: 1 } : null;
    }
    case "unlock": {
      const { play, menu } = unlockButtons(view);
      if (contains(play, p)) return "start";
      return contains(menu, p) ? "title" : null;
    }
    case "awards":
      return contains(guideButtons(view).back, p) ? "title" : null;
    case "title": {
      if (contains(guideButton, p)) return "guide";
      if (contains(awardsButton, p)) return "awards";
      const hero = heroRects(view).findIndex((r) => contains(r, p));
      if (hero >= 0) return { hero };
      // with a saved round only its two buttons start anything
      if (!cards) return "start";
      const { resume, fresh } = continueButtons(view);
      if (contains(resume, p)) return "start";
      return contains(fresh, p) ? "new" : null;
    }
    case "over":
    case "won":
      return contains(heroButton(view), p) ? "title" : "start";
    case "cleared": {
      const power = powerRects(view, cards).findIndex((r) => contains(r, p));
      return power < 0 ? "start" : { power };
    }
    case "pause":
      return "resume";
    case "play":
      if (cards > 1 && contains(swapButton(view), p)) return "swap";
      return contains(pauseButton(view), p) ? "pause" : "steer";
    case "pick": {
      const rects = cardRects(view, cards);
      const index = rects.findIndex((r) => contains(r, p));
      return index < 0 ? null : { choose: index };
    }
  }
}
