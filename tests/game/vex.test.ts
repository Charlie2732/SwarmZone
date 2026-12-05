import { describe, expect, it } from "vitest";
import type { GameEvent } from "../../src/game/events";
import { hurtPlayer } from "../../src/game/heroes";
import { LEVEL_CAP } from "../../src/game/mastery";
import { advance, chooseHero, createGame, start, turnHero } from "../../src/game/screens";
import { createRound } from "../../src/game/state";
import { PLAYER, VEX } from "../../src/game/tuning";
import { damageMonster } from "../../src/game/weapons";
import { commandForTap, contains, heroRects, viewFor } from "../../src/render/layout";
import { parseSave } from "../../src/storage/save";
import { testVex } from "../../src/storage/testmode";
import { addMonster, DT, STILL, VIEW } from "../helpers";
import { noProgress } from "../../src/game/awards";

const open = () => ({ ...noProgress(), vex: true });
const clear = (game: ReturnType<typeof createGame>, stage: number) => {
  start(game, 1);
  game.round.stage = Math.min(10, stage + 1);
  game.round.bossKills = 1;
  if (stage === 10) game.round.won = true;
  else game.round.stageCleared = true;
  return advance(game, STILL, VIEW, DT);
};

describe("VEX", () => {
  it("is locked until the whole game has been cleared", () => {
    const game = createGame(0);
    chooseHero(game, 2);
    expect(game.hero).toBe("astro");
    expect(clear(game, 9).some((e) => e.type === "unlocked")).toBe(false);
    const other = createGame(0);
    expect(clear(other, 10)).toContainEqual({ type: "unlocked" });
    expect([other.progress.vex, other.unlockedNow]).toEqual([true, true]);
  });
  it("can then be chosen and is not announced again", () => {
    const game = createGame(0, "astro", undefined, open());
    chooseHero(game, 2);
    expect(game.hero).toBe("vex");
    expect(clear(game, 10).some((e) => e.type === "unlocked")).toBe(false);
  });
  it("is passed over by the arrow keys while locked", () => {
    const game = createGame(0, "nova");
    turnHero(game, 1);
    expect(game.hero).toBe("nova");
    game.progress.vex = true;
    turnHero(game, 1);
    expect(game.hero).toBe("vex");
    turnHero(game, 1);
    expect(game.hero).toBe("vex");
    turnHero(game, -1);
    expect(game.hero).toBe("nova");
  });
  it("stands 150, runs 150, hits harder and brings two weapons", () => {
    const round = createRound(1, "shot", ["shot"], "vex");
    expect([round.player.maxHealth, round.player.speed]).toEqual([150, 150]);
    expect(round.player.damage).toBeCloseTo(PLAYER.damage * 1.3);
    expect(round.weapons.map((w) => w.id)).toEqual(["shot", "lightning"]);
  });
  it("takes health from every eighth monster", () => {
    const round = createRound(1, "shot", ["shot"], "vex");
    round.player.health = 100;
    const events: GameEvent[] = [];
    for (let i = 0; i < VEX.healEvery; i++) damageMonster(round, addMonster(round, "blob", 200, 0), 1e9, events);
    expect(round.player.health).toBe(100 + VEX.heal);
    expect(events.filter((e) => e.type === "leech")).toHaveLength(1);
  });
  it("roars at level ten when hit: no harm, and the near are thrown back", () => {
    const round = createRound(1, "shot", ["shot"], "vex");
    round.mastery = LEVEL_CAP;
    const near = addMonster(round, "tank", 40, 0);
    near.health = 1000;
    const events: GameEvent[] = [];
    expect(hurtPlayer(round, 20, events)).toBe(false);
    expect(near.x).toBeGreaterThan(100);
    expect(near.health).toBeLessThan(1000);
    expect(hurtPlayer(round, 20, events)).toBe(true);
  });
  it("has a third card that fits a narrow phone", () => {
    for (const view of [viewFor(360, 640, 1), viewFor(800, 360, 1)]) {
      const rects = heroRects(view);
      expect(rects).toHaveLength(3);
      for (const r of rects) {
        expect(r.x).toBeGreaterThanOrEqual(0);
        expect(r.x + r.w).toBeLessThanOrEqual(view.width);
      }
      const third = rects[2]!;
      expect(commandForTap("title", { x: third.x + 5, y: third.y + 5 }, view, 0)).toEqual({ hero: 2 });
      expect(contains(rects[1]!, { x: third.x + 5, y: third.y + 5 })).toBe(false);
    }
  });
  it("is saved, but not chosen from a save where it is still locked", () => {
    expect(parseSave('{"version":2,"hero":"vex"}').hero).toBe("astro");
    const save = parseSave('{"version":2,"hero":"vex","progress":{"vex":true},"xp":{"vex":50}}');
    expect([save.hero, save.progress.vex, save.xp.vex]).toEqual(["vex", true, 50]);
  });
  it("can be tried on the development server only", () => {
    expect(testVex("?vex", true)).toBe(true);
    expect(testVex("?vex", false)).toBe(false);
    expect(testVex("", true)).toBe(false);
  });
});
