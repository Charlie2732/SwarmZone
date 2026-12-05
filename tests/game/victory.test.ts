import { describe, expect, it } from "vitest";
import { SONGS, songFor } from "../../src/audio/songs";
import { advance, createGame, start, toTitle } from "../../src/game/screens";
import { noProgress } from "../../src/game/awards";
import { commandForKey } from "../../src/input/movement";
import { commandForTap, contains, unlockButtons, viewFor } from "../../src/render/layout";
import { DT, STILL, VIEW } from "../helpers";

type Game = ReturnType<typeof createGame>;
const wait = (g: Game, s: number) => advance(g, STILL, VIEW, s);
function won(vex = false): Game {
  const g = createGame(0, "astro", undefined, { ...noProgress(), vex });
  start(g, 1);
  g.round.stage = 10;
  g.round.won = true;
  wait(g, DT);
  wait(g, 0.6);
  return g;
}

describe("after the last boss", () => {
  it("shows the unlock next, the first time, whether tapped or sent to the menu", () => {
    for (const next of [(g: Game) => start(g, 2), toTitle]) {
      const g = won();
      expect(g.screen).toBe("won");
      next(g);
      expect(g.screen).toBe("unlock");
    }
  });
  it("starts a new round at once when VEX was already there", () => {
    const g = won(true);
    start(g, 2);
    expect(g.screen).toBe("play");
  });
  it("waits for the reveal before the unlock can be left", () => {
    const g = won();
    start(g, 2);
    wait(g, 0.7);
    start(g, 3);
    toTitle(g);
    expect(g.screen).toBe("unlock");
    wait(g, 1);
    start(g, 3);
    expect([g.screen, g.hero, g.round.hero]).toEqual(["play", "vex", "vex"]);
  });
  it("can also lead to the menu", () => {
    const g = won();
    start(g, 2);
    wait(g, 2);
    toTitle(g);
    expect(g.screen).toBe("title");
  });
  it.each([viewFor(360, 640, 1), viewFor(360, 560, 1), viewFor(800, 360, 1)])("has two buttons that fit; elsewhere does nothing (%o)", (view) => {
    const { play, menu } = unlockButtons(view);
    for (const r of [play, menu]) {
      expect(r.x).toBeGreaterThanOrEqual(0);
      expect(r.x + r.w).toBeLessThanOrEqual(view.width);
      expect(r.y + r.h).toBeLessThanOrEqual(view.height);
    }
    expect(contains(play, { x: menu.x + 5, y: menu.y + 5 })).toBe(false);
    expect(commandForTap("unlock", { x: play.x + 5, y: play.y + 5 }, view, 0)).toBe("start");
    expect(commandForTap("unlock", { x: menu.x + 5, y: menu.y + 5 }, view, 0)).toBe("title");
    expect(commandForTap("unlock", { x: 5, y: 60 }, view, 0)).toBeNull();
  });
  it("has keys", () => {
    expect(commandForKey("unlock", "enter")).toBe("start");
    expect(commandForKey("unlock", "escape")).toBe("title");
  });
  it("plays a long victory tune, on into the unlock", () => {
    expect(songFor("won", false, 10)).toBe("victory");
    expect(songFor("unlock", false, 10)).toBe("victory");
    expect(SONGS.victory.lead).toHaveLength(128);
  });
});
