import { describe, expect, it } from "vitest";
import { cardRects, commandForTap, gridRects, contains, musicButton, pauseButton, soundButton, viewFor, type Rect } from "../../src/render/layout";

const tall = { width: 360, height: 640 }, wide = { width: 780, height: 360 };
const middle = (r: Rect) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });

describe("view", () => {
  it("makes the short side 360 units", () => {
    expect(viewFor(720, 1280, 2)).toEqual({ width: 360, height: 640, scale: 4 });
  });
  it("survives a window with no size", () => {
    const v = viewFor(0, 0, 1);
    expect(v.scale).toBeGreaterThan(0);
    expect(Number.isFinite(v.width)).toBe(true);
  });
});

describe("upgrade cards", () => {
  it.each([tall, wide])("fit the screen without overlapping (%o)", (view) => {
    const cards = cardRects(view, 3);
    for (const c of cards) {
      expect(c.x).toBeGreaterThanOrEqual(0);
      expect(c.x + c.w).toBeLessThanOrEqual(view.width);
      expect(c.y + c.h).toBeLessThanOrEqual(view.height);
    }
    expect(contains(cards[0]!, middle(cards[1]!))).toBe(false);
  });
  it("are stacked in portrait and side by side in landscape", () => {
    expect(cardRects(tall, 3)[0]!.x).toBe(cardRects(tall, 3)[1]!.x);
    expect(cardRects(wide, 3)[0]!.y).toBe(cardRects(wide, 3)[1]!.y);
  });
  it("centres a single card", () => {
    expect(middle(cardRects(wide, 1)[0]!).x).toBeCloseTo(390);
  });
});

describe("weapon cards", () => {
  it.each([tall, wide, { width: 640, height: 360 }])("fit six without overlapping (%o)", (view) => {
    const cards = gridRects(view, 6);
    for (const c of cards) {
      expect(c.x).toBeGreaterThanOrEqual(0);
      expect(c.x + c.w).toBeLessThanOrEqual(view.width);
      expect(c.y).toBeGreaterThanOrEqual(100);
      expect(c.y + c.h).toBeLessThanOrEqual(view.height);
    }
    for (let i = 0; i < 6; i++) {
      for (let j = 0; j < 6; j++) if (i !== j) expect(contains(cards[i]!, middle(cards[j]!))).toBe(false);
    }
  });
  it("are chosen by tapping", () => {
    for (const screen of ["arm", "unlock"] as const) {
      expect(commandForTap(screen, middle(gridRects(tall, 5)[4]!), tall, 5)).toEqual({ choose: 4 });
    }
  });
});

describe("taps", () => {
  it("steers during play, except on a button", () => {
    expect(commandForTap("play", { x: 100, y: 400 }, tall, 0)).toBe("steer");
    expect(commandForTap("play", middle(pauseButton(tall)), tall, 0)).toBe("pause");
    expect(commandForTap("play", middle(soundButton(tall)), tall, 0)).toBe("mute");
  });
  it("starts, resumes and restarts, but the sound button only mutes", () => {
    expect(commandForTap("title", { x: 100, y: 400 }, tall, 0)).toBe("start");
    expect(commandForTap("pause", { x: 100, y: 400 }, tall, 0)).toBe("resume");
    expect(commandForTap("over", { x: 100, y: 400 }, tall, 0)).toBe("start");
    for (const screen of ["title", "pause"] as const) {
      expect(commandForTap(screen, middle(soundButton(tall)), tall, 0)).toBe("mute");
    }
  });
  it("has a music button of its own", () => {
    for (const screen of ["title", "play", "pause"] as const) {
      expect(commandForTap(screen, middle(musicButton(tall)), tall, 0)).toBe("music");
    }
    expect(contains(soundButton(tall), middle(musicButton(tall)))).toBe(false);
  });
  it("chooses the tapped card and nothing beside them", () => {
    const cards = cardRects(tall, 3);
    expect(commandForTap("pick", middle(cards[2]!), tall, 3)).toEqual({ choose: 2 });
    expect(commandForTap("pick", { x: 2, y: 2 }, tall, 3)).toBeNull();
  });
});
