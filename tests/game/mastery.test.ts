import { describe, expect, it } from "vitest";
import type { GameEvent } from "../../src/game/events";
import { hurtPlayer, type Hero } from "../../src/game/heroes";
import { LEVEL_CAP, levelOf, rewardAt, xpFor, xpToReach } from "../../src/game/mastery";
import { advance, choose, createGame, start } from "../../src/game/screens";
import { createRound } from "../../src/game/state";
import { step } from "../../src/game/step";
import { MASTERY } from "../../src/game/tuning";
import { parseSave } from "../../src/storage/save";
import { testLevel } from "../../src/storage/testmode";
import { addMonster, DT, quietRound, STILL, VIEW } from "../helpers";

const wait = (g: ReturnType<typeof createGame>, s: number) => advance(g, STILL, VIEW, s);
const atLevel = (level: number) => ({ astro: xpToReach(level), nova: xpToReach(level), vex: xpToReach(level) });

function master(hero: Hero) {
  const r = createRound(1, "shot", ["shot"], hero);
  r.mastery = LEVEL_CAP;
  r.spawnTimer = 1e9;
  r.nextBossAt = Infinity;
  r.heartAt = Infinity;
  r.weapons[0]!.timer = 1e9;
  return r;
}
const run = (r: ReturnType<typeof master>, seconds: number) => {
  for (let i = 0; i < Math.round(seconds / DT); i++) {
    r.weapons[0]!.timer = 1e9;
    step(r, { x: 1, y: 0 }, VIEW, DT);
  }
};

describe("experience", () => {
  it("comes from monsters and bosses", () => {
    const r = quietRound();
    r.kills = 70;
    r.bossKills = 2;
    expect(xpFor(r)).toBe(170);
  });
  it("takes more for every level, up to ten", () => {
    expect([2, 3, 5, 7, 10].map(xpToReach)).toEqual([40, 120, 400, 840, 1800]);
    expect([0, 39, 40, 119, 120, 1800, 1e9].map(levelOf)).toEqual([1, 1, 2, 2, 3, 10, 10]);
  });
  it("goes to the figure played, once, when the round ends", () => {
    const g = createGame(0, "nova");
    start(g, 1);
    g.round.kills = 45;
    g.round.player.health = 0;
    wait(g, DT);
    wait(g, 1);
    expect(g.xp).toEqual({ astro: 0, nova: 45, vex: 0 });
    expect([g.gained, g.levelBefore, g.screen]).toEqual([45, 1, "over"]);
  });
  it("is given for a victory too", () => {
    const g = createGame(0);
    start(g, 1);
    g.round.stage = 10;
    g.round.bossKills = 9;
    g.round.won = true;
    wait(g, DT);
    expect(g.xp.astro).toBe(450);
  });
});

describe("rewards", () => {
  const player = (level: number) => {
    const g = createGame(0, "astro", atLevel(level));
    start(g, 1);
    return g;
  };
  it("gives health from level 2 and speed from level 7", () => {
    expect([player(1).round.player.maxHealth, player(2).round.player.maxHealth]).toEqual([120, 125]);
    expect(player(2).round.player.health).toBe(125);
    expect(player(7).round.player.speed).toBeCloseTo(player(6).round.player.speed * 1.05);
  });
  it("gives a free card at the start from level 5, without raising the level in the round", () => {
    expect(player(4).screen).toBe("play");
    const g = player(5);
    expect([g.screen, g.round.offered.length]).toEqual(["pick", 3]);
    wait(g, 0.6);
    choose(g, 0);
    expect([g.screen, g.round.level]).toEqual(["play", 1]);
  });
  it("names what each level brings", () => {
    expect([2, 3, 5, 7].every((level) => rewardAt("astro", level))).toBe(true);
    expect(rewardAt("astro", 10)).not.toBe(rewardAt("nova", 10));
    expect(rewardAt("astro", 4)).toBeNull();
  });
});

describe("the strength of level ten", () => {
  it("is not had before", () => {
    const r = master("astro");
    r.mastery = 9;
    expect(hurtPlayer(r, 10, [])).toBe(true);
  });
  it("makes Dutch untouchable for a while, then has to recharge", () => {
    const r = master("astro");
    const events: GameEvent[] = [];
    expect(hurtPlayer(r, 10, events)).toBe(false);
    expect(events).toEqual([{ type: "super" }]);
    run(r, MASTERY.superTime - 0.2);
    expect(hurtPlayer(r, 10, events)).toBe(false);
    run(r, 0.4);
    expect(hurtPlayer(r, 10, events)).toBe(true);
    run(r, MASTERY.superRecharge);
    expect(hurtPlayer(r, 10, events)).toBe(false);
  });
  it("makes Ripley rush and shock what is near", () => {
    const r = master("nova");
    hurtPlayer(r, 10, []);
    const from = r.player.x;
    run(r, 1);
    expect(r.player.x - from).toBeCloseTo(r.player.speed * MASTERY.rush, 0);
    const m = addMonster(r, "blob", r.player.x + 20, r.player.y);
    m.health = 1000;
    run(r, DT);
    expect(m.health).toBeLessThan(1000);
    // fast, not untouchable
    expect(hurtPlayer(r, 10, [])).toBe(true);
  });
});

describe("keeping it", () => {
  it("is saved, and nonsense is dropped", () => {
    expect(parseSave('{"version":2,"xp":{"astro":500,"nova":7}}').xp).toEqual({ astro: 500, nova: 7, vex: 0 });
    expect(parseSave('{"version":2,"xp":{"astro":-3,"nova":"9"}}').xp).toEqual({ astro: 0, nova: 0, vex: 0 });
    expect(parseSave('{"version":2}').xp).toEqual({ astro: 0, nova: 0, vex: 0 });
  });
  it("has a test address", () => {
    expect(testLevel("?niva=10", true)).toBe(10);
    expect(testLevel("?niva=10", false)).toBeNull();
    for (const bad of ["", "?niva=0", "?niva=11", "?niva=x"]) expect(testLevel(bad, true)).toBeNull();
  });
});
