import { describe, expect, it } from "vitest";
import { advance, createGame, showSplash, start } from "../../src/game/screens";
import { songFor } from "../../src/audio/songs";
import { commandForKey } from "../../src/input/movement";
import { commandForTap, viewFor } from "../../src/render/layout";
import { STILL, VIEW } from "../helpers";

const wait = (game: ReturnType<typeof createGame>, seconds: number) => {
  for (let i = 0; i < Math.round(seconds * 20); i++) advance(game, STILL, VIEW, 0.05);
};
const opened = () => {
  const game = createGame(0);
  showSplash(game);
  return game;
};

describe("studio intro", () => {
  it("shows the splash for 3 seconds, then the title", () => {
    const game = opened();
    wait(game, 2.9);
    expect(game.screen).toBe("splash");
    wait(game, 0.2);
    expect(game.screen).toBe("title");
  });
  it("starts nothing during the splash or while the title fades in", () => {
    const game = opened();
    start(game, 1);
    expect(game.screen).toBe("splash");
    wait(game, 3.5);
    start(game, 1);
    expect(game.screen).toBe("title");
    wait(game, 0.8);
    start(game, 1);
    expect(game.screen).toBe("play");
  });
  it("ignores keys and taps on the splash and plays no music", () => {
    const view = viewFor(360, 700, 1);
    expect(commandForKey("splash", "enter")).toBeNull();
    expect(commandForKey("splash", "m")).toBeNull();
    expect(commandForTap("splash", { x: 180, y: 350 }, view, 0)).toBeNull();
    expect(songFor("splash", false)).toBeNull();
  });
});
