import { describe, expect, it } from "vitest";
import { advance, chooseHero, createGame, showSplash, start, toTitle } from "../../src/game/screens";
import { commandForKey } from "../../src/input/movement";
import { commandForTap, contains, heroButton, heroRects, viewFor } from "../../src/render/layout";
import { parseSave } from "../../src/storage/save";
import { STILL, VIEW } from "../helpers";

const views = [viewFor(360, 640, 1), viewFor(412, 780, 1), viewFor(800, 360, 1)];
const middle = (r: { x: number; y: number; w: number; h: number }) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });
const wait = (game: ReturnType<typeof createGame>, seconds: number) => advance(game, STILL, VIEW, seconds);

describe("choice of figure", () => {
  it("starts as the white astronaut and can be changed on the title", () => {
    const game = createGame(0);
    expect(game.hero).toBe("astro");
    chooseHero(game, 1);
    expect([game.hero, game.screen]).toEqual(["nova", "title"]);
    start(game, 1);
    expect([game.hero, game.screen]).toEqual(["nova", "play"]);
    chooseHero(game, 0);
    expect(game.hero).toBe("nova");
  });
  it("cannot be changed while the title fades in", () => {
    const game = createGame(0);
    showSplash(game);
    for (let i = 0; i < 62; i++) wait(game, 0.05);
    chooseHero(game, 1);
    expect(game.hero).toBe("astro");
  });
  it("is reached again from the result screens, without starting by a double tap", () => {
    const game = createGame(0);
    start(game, 1);
    game.round.player.health = 0;
    wait(game, 0.01);
    toTitle(game);
    expect(game.screen).toBe("over");
    wait(game, 0.6);
    toTitle(game);
    expect(game.screen).toBe("title");
    start(game, 2);
    expect(game.screen).toBe("title");
    wait(game, 0.6);
    start(game, 2);
    expect(game.screen).toBe("play");
  });
  it.each(views)("is made by tapping a figure; elsewhere starts (%o)", (view) => {
    const [first, second] = heroRects(view);
    expect(commandForTap("title", middle(first!), view, 0)).toEqual({ hero: 0 });
    expect(commandForTap("title", middle(second!), view, 0)).toEqual({ hero: 1 });
    expect(contains(first!, middle(second!))).toBe(false);
    expect(commandForTap("title", { x: view.width / 2, y: view.height / 2 + 140 }, view, 0)).toBe("start");
    for (const screen of ["over", "won"] as const) {
      expect(commandForTap(screen, middle(heroButton(view)), view, 0)).toBe("title");
      expect(commandForTap(screen, { x: 5, y: 60 }, view, 0)).toBe("start");
      const button = heroButton(view);
      expect(button.y + button.h).toBeLessThanOrEqual(view.height);
    }
  });
  it("can be made with the keyboard", () => {
    expect(commandForKey("title", "arrowleft")).toEqual({ turn: -1 });
    expect(commandForKey("title", "arrowright")).toEqual({ turn: 1 });
    expect(commandForKey("over", "f")).toBe("title");
    expect(commandForKey("play", "arrowleft")).toBeNull();
  });
  it("is remembered, and unknown values fall back", () => {
    expect(parseSave('{"version":2,"hero":"nova"}').hero).toBe("nova");
    expect(parseSave('{"version":2,"hero":"robot"}').hero).toBe("astro");
    expect(parseSave('{"version":2}').hero).toBe("astro");
  });
});
