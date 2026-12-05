import { describe, expect, it } from "vitest";
import { GUIDE } from "../../src/game/guide";
import { advance, createGame, openGuide, showSplash, start, toTitle, turnPage } from "../../src/game/screens";
import { commandForKey } from "../../src/input/movement";
import { commandForTap, contains, guideButton, guideButtons, musicButton, viewFor } from "../../src/render/layout";
import { STILL, VIEW } from "../helpers";

const wait = (g: ReturnType<typeof createGame>, s: number) => advance(g, STILL, VIEW, s);
const middle = (r: { x: number; y: number; w: number; h: number }) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });

describe("guide text", () => {
  it("has fifteen pages that fit a narrow phone and a low screen", () => {
    expect(GUIDE).toHaveLength(15);
    for (const page of GUIDE) {
      expect(page.lines.length).toBeLessThanOrEqual(10);
      for (const line of page.lines) expect(line.length).toBeLessThanOrEqual(40);
    }
  });
  it("keeps the weaknesses secret", () => {
    const all = GUIDE.flatMap((page) => page.lines).join(" ").toLowerCase();
    expect(all).toContain("svaghet");
    expect(all).not.toMatch(/tål inte|svag mot (is|eld)/);
  });
});

describe("guide screen", () => {
  it("opens from the title at the first page and leads back", () => {
    const g = createGame(0);
    openGuide(g);
    expect([g.screen, g.page]).toEqual(["guide", 0]);
    wait(g, 0.6);
    turnPage(g, 1);
    turnPage(g, 1);
    expect(g.page).toBe(2);
    toTitle(g);
    expect(g.screen).toBe("title");
    wait(g, 0.6);
    openGuide(g);
    expect(g.page).toBe(0);
  });
  it("stops at the first and last page", () => {
    const g = createGame(0);
    openGuide(g);
    wait(g, 0.6);
    turnPage(g, -1);
    expect(g.page).toBe(0);
    for (let i = 0; i < 20; i++) turnPage(g, 1);
    expect(g.page).toBe(GUIDE.length - 1);
  });
  it("cannot be opened during the intro or a round, nor turned by the opening tap", () => {
    const g = createGame(0);
    showSplash(g);
    openGuide(g);
    expect(g.screen).toBe("splash");
    const h = createGame(0);
    openGuide(h);
    turnPage(h, 1);
    expect(h.page).toBe(0);
    const i = createGame(0);
    start(i, 1);
    openGuide(i);
    expect(i.screen).toBe("play");
  });
  it.each([viewFor(360, 640, 1), viewFor(360, 560, 1), viewFor(800, 360, 1)])("has buttons that fit and answer (%o)", (view) => {
    expect(commandForTap("title", middle(guideButton), view, 0)).toBe("guide");
    expect(contains(guideButton, middle(musicButton(view, true)))).toBe(false);
    const { previous, back, next } = guideButtons(view);
    for (const r of [previous, back, next]) {
      expect(r.x).toBeGreaterThanOrEqual(0);
      expect(r.x + r.w).toBeLessThanOrEqual(view.width);
      expect(r.y + r.h).toBeLessThanOrEqual(view.height);
    }
    expect(commandForTap("guide", middle(previous), view, 0)).toEqual({ page: -1 });
    expect(commandForTap("guide", middle(next), view, 0)).toEqual({ page: 1 });
    expect(commandForTap("guide", middle(back), view, 0)).toBe("title");
  });
  it("has keys", () => {
    expect(commandForKey("title", "g")).toBe("guide");
    expect(commandForKey("guide", "arrowright")).toEqual({ page: 1 });
    expect(commandForKey("guide", "arrowleft")).toEqual({ page: -1 });
    expect(commandForKey("guide", "escape")).toBe("title");
    expect(commandForKey("play", "g")).toBeNull();
  });
});
