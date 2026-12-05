import { describe, expect, it } from "vitest";
import { songFor } from "../../src/audio/songs";
import { dropCrystal } from "../../src/game/crystals";
import { advance, choose, createGame, start, type Game } from "../../src/game/screens";
import { damageMonster } from "../../src/game/weapons";
import { commandForKey } from "../../src/input/movement";
import { commandForTap, viewFor } from "../../src/render/layout";
import { addMonster, DT, quietRound, STILL, VIEW } from "../helpers";

/** A round in play whose boss has just been hit fatally. */
function bossJustKilled(unlocked: Game["unlocked"] = ["shot", "rocket", "laser", "lightning", "saw", "mine"]): Game {
  const game = createGame(0, unlocked);
  game.screen = "play";
  game.round = quietRound();
  game.round.crystalsNeeded = 1000;
  const boss = addMonster(game.round, "boss", 400, 0);
  addMonster(game.round, "blob", 300, 300);
  game.round.nextBossAt = Infinity;
  dropCrystal(game.round, -500, 0, 5);
  game.round.rockets.push({ x: 600, y: 0, angle: 0, target: null, timeLeft: 1, damage: 1, radius: 10 });
  damageMonster(game.round, boss, 1e9, []);
  return game;
}
const frame = (game: Game) => advance(game, STILL, VIEW, DT);

describe("stage cleared", () => {
  it("shows its screen with an empty field and every crystal credited", () => {
    const game = bossJustKilled();
    const lying = 5 + 15 * 2;
    frame(game);
    expect(game.screen).toBe("cleared");
    expect(game.round).toMatchObject({ stage: 2, stageCleared: false, monsters: [], crystals: [], rockets: [], shots: [], blades: [], mines: [] });
    expect(game.round.crystalProgress).toBe(lying);
  });
  it("waits, then continues the same round and levels up from the crystals", () => {
    const game = bossJustKilled();
    game.round.crystalsNeeded = 10;
    frame(game);
    const round = game.round;
    start(game, 1);
    expect(game.screen).toBe("cleared");
    for (let i = 0; i < 60; i++) frame(game);
    expect(round.time).toBeLessThan(0.1);
    start(game, 1);
    expect(game.screen).toBe("play");
    expect(game.round).toBe(round);
    frame(game);
    expect(game.screen).toBe("pick");
  });
  it("comes after the weapon unlock", () => {
    const game = bossJustKilled(["shot"]);
    frame(game);
    expect(game.screen).toBe("unlock");
    game.screenTime = 1;
    choose(game, 0);
    expect(game.screen).toBe("cleared");
  });
  it("is not shown to a dead astronaut", () => {
    const game = bossJustKilled();
    game.round.player.health = 0;
    frame(game);
    expect(game.screen).toBe("over");
  });
  it("answers keys and taps, and plays the music of the new stage", () => {
    expect(commandForKey("cleared", "enter")).toBe("start");
    expect(commandForKey("cleared", "a")).toBeNull();
    expect(commandForTap("cleared", { x: 100, y: 300 }, viewFor(360, 700, 1), 0)).toBe("start");
    expect(songFor("cleared", false, 2)).toBe("synth");
  });
});
