import { describe, expect, it } from "vitest";
import { commandForKey } from "../../src/input/movement";
import { commandForTap, contains, fullscreenButton, guideButton, musicButton, soundButton, viewFor } from "../../src/render/layout";
import { fullscreen, type Page } from "../../src/ui/fullscreen";

const middle = (r: { x: number; y: number; w: number; h: number }) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });

describe("the full screen button", () => {
  it.each([viewFor(360, 640, 1), viewFor(360, 560, 1), viewFor(800, 360, 1)])("sits beside the others on the title and answers (%o)", (view) => {
    const full = fullscreenButton(view, true);
    expect(full.y).toBe(musicButton(view, true).y);
    expect(full.x + full.w).toBeLessThan(musicButton(view, true).x);
    expect(contains(guideButton, { x: full.x, y: full.y + 5 })).toBe(false);
    expect(commandForTap("title", middle(full), view, 0)).toBe("fullscreen");
  });
  it("is there on pause too, clear of the other buttons", () => {
    const view = viewFor(360, 640, 1);
    const full = fullscreenButton(view);
    expect(full.x).toBeGreaterThan(soundButton(view).x + soundButton(view).w);
    expect(commandForTap("pause", middle(full), view, 0)).toBe("fullscreen");
    expect(commandForTap("play", middle(full), view, 0)).toBe("pause");
  });
  it("has the key F", () => {
    expect(commandForKey("title", "f")).toBe("fullscreen");
    expect(commandForKey("pause", "f")).toBe("fullscreen");
    expect(commandForKey("play", "f")).toBeNull();
    expect(commandForKey("over", "f")).toBe("title");
  });
});

function fakePage(prefix: "" | "webkit" | null) {
  const log: string[] = [];
  const page: Page = { documentElement: {} };
  if (prefix === null) return { page, log };
  const element = prefix ? "webkitFullscreenElement" : "fullscreenElement";
  page.documentElement[prefix ? "webkitRequestFullscreen" : "requestFullscreen"] = () => {
    log.push("enter");
    page[element] = {};
  };
  page[prefix ? "webkitExitFullscreen" : "exitFullscreen"] = () => {
    log.push("leave");
    page[element] = null;
  };
  return { page, log };
}

describe("switching full screen", () => {
  it.each(["", "webkit"] as const)("goes in and out (%s)", (prefix) => {
    const { page, log } = fakePage(prefix);
    const screen = fullscreen(page);
    expect(screen.state()).toBe(false);
    screen.toggle();
    expect(screen.state()).toBe(true);
    screen.toggle();
    expect([screen.state(), log]).toEqual([false, ["enter", "leave"]]);
  });
  it("is not offered where it cannot work, and survives a refusal", () => {
    const none = fullscreen(fakePage(null).page);
    expect(none.state()).toBeNull();
    none.toggle();
    const refusing = fullscreen({ documentElement: { requestFullscreen: () => Promise.reject(new Error("no")) } });
    expect(() => refusing.toggle()).not.toThrow();
  });
});
