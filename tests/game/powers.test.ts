import { describe, expect, it } from "vitest";
import type { GameEvent } from "../../src/game/events";
import { advance, createGame, pickPower, start, swap } from "../../src/game/screens";
import type { Round } from "../../src/game/state";
import { step } from "../../src/game/step";
import { POWERS, WEAK_FACTOR } from "../../src/game/tuning";
import { damageMonster } from "../../src/game/weapons";
import { commandForKey } from "../../src/input/movement";
import { commandForTap, powerRects, swapButton, viewFor } from "../../src/render/layout";
import { testPowers } from "../../src/storage/testmode";
import { addMonster, DT, quietRound, STILL, VIEW } from "../helpers";

function field(...powers: Round["powers"]) {
  const r = quietRound();
  r.nextBossAt = Infinity;
  r.heartAt = Infinity;
  r.powers = powers;
  r.power = powers[0] ?? null;
  r.player.health = r.player.maxHealth = 1e6;
  return r;
}
function run(r: Round, seconds: number): GameEvent[] {
  const events: GameEvent[] = [];
  for (let i = 0; i < Math.round(seconds / DT); i++) {
    r.spawnTimer = 1e9;
    r.weapons[0]!.timer = 1e9;
    events.push(...step(r, STILL, VIEW, DT));
  }
  return events;
}
const sturdy = (r: Round, x: number, y: number) => {
  const m = addMonster(r, "blob", x, y);
  m.health = m.maxHealth = 1000;
  m.speed = 0;
  return m;
};
const sturdyBoss = (r: Round) => {
  const boss = addMonster(r, "boss", 100, 0);
  boss.health = boss.maxHealth = 1000;
  boss.speed = 0;
  boss.attack = null;
  return boss;
};
function clearedGame(stage: number, ...powers: Round["powers"]) {
  const game = createGame(0, ["shot", "rocket", "laser", "lightning", "saw", "mine"]);
  game.screen = "play";
  game.round = field(...powers);
  game.round.stage = stage;
  game.round.crystalsNeeded = 1000;
  game.round.bolts.push({ kind: "ice", x: 900, y: 0, vx: 0, vy: 0, life: 9, damage: 1 });
  damageMonster(game.round, addMonster(game.round, "boss", 500, 0), 1e9, []);
  advance(game, STILL, VIEW, DT);
  return game;
}

describe("collecting", () => {
  const beat = (stage: number) => {
    const r = field();
    r.stage = stage;
    damageMonster(r, addMonster(r, "boss", 500, 0), 1e9, []);
    return r.powers;
  };
  it("comes from the bosses of stages 3, 6 and 8", () => {
    expect([1, 2, 3, 6, 8, 9].map(beat)).toEqual([[], [], ["ice"], ["slam"], ["fire"], []]);
  });
  it("chooses the new one beforehand and keeps the others", () => {
    const game = clearedGame(6, "ice");
    expect(game.screen).toBe("cleared");
    expect([game.round.powers, game.round.power]).toEqual([["ice", "slam"], "slam"]);
    expect(game.round.bolts).toEqual([]);
  });
  it("lets the stage-cleared screen choose, once it has settled", () => {
    const game = clearedGame(6, "ice");
    pickPower(game, 0);
    expect(game.round.power).toBe("slam");
    advance(game, STILL, VIEW, 1);
    pickPower(game, 0);
    expect([game.round.power, game.screen]).toEqual(["ice", "cleared"]);
    start(game, 1);
    expect(game.screen).toBe("play");
  });
  it("switches in turn during play only", () => {
    const game = createGame(0);
    start(game, 1);
    game.round.powers = ["ice", "slam", "fire"];
    game.round.power = "ice";
    const seen = [1, 2, 3].map(() => (swap(game), game.round.power));
    expect(seen).toEqual(["slam", "fire", "ice"]);
    game.screen = "pause";
    swap(game);
    expect(game.round.power).toBe("ice");
  });
  it("starts a round with none", () => expect([quietRound().powers, quietRound().power]).toEqual([[], null]));
  it("fires only the active one", () => {
    const r = field("slam", "ice", "fire");
    sturdy(r, 60, 0);
    const events = run(r, 3);
    expect(events.some((e) => e.type === "ice" || e.type === "flame")).toBe(false);
    expect(r.bolts).toEqual([]);
  });
});

describe("ice", () => {
  it("freezes a monster, which then neither moves nor hurts", () => {
    const r = field("ice");
    const m = sturdy(r, 100, 0);
    m.speed = 40;
    run(r, 0.8);
    expect(m.health).toBeLessThan(1000);
    expect(m.frozen).toBeGreaterThan(0);
    const x = m.x;
    run(r, 0.3);
    expect(m.x).toBeCloseTo(x);
    m.x = r.player.x;
    const health = r.player.health;
    run(r, 0.1);
    expect(r.player.health).toBe(health);
  });
  it("hurts a boss without freezing it", () => {
    const r = field("ice");
    const boss = sturdyBoss(r);
    run(r, 0.8);
    expect(boss.health).toBeLessThan(1000);
    expect(boss.frozen).toBe(0);
  });
});

describe("fire", () => {
  it("sets a monster alight, which goes on burning and then goes out", () => {
    const r = field("fire");
    const m = sturdy(r, 100, 0);
    run(r, 0.6);
    expect(m.burning).toBeGreaterThan(0);
    const health = m.health;
    r.power = null;
    run(r, 1);
    expect(m.health).toBeLessThan(health);
    run(r, POWERS.fire.burn);
    const out = m.health;
    run(r, 1);
    expect([m.burning, m.health]).toEqual([0, out]);
  });
  it("and ice undo each other", () => {
    const r = field("fire");
    const m = sturdy(r, 100, 0);
    m.frozen = 10;
    run(r, 0.6);
    expect([m.frozen, m.burning > 0]).toEqual([0, true]);
    r.power = "ice";
    run(r, 0.8);
    expect([m.frozen > 0, m.burning]).toEqual([true, 0]);
  });
});

describe("slam", () => {
  it("waits for a monster to come near", () => {
    const r = field("slam");
    sturdy(r, 600, 0);
    expect(run(r, 6).some((e) => e.type === "blast")).toBe(false);
  });
  it("hurts and throws back what is near", () => {
    const r = field("slam");
    const m = sturdy(r, 60, 0);
    expect(run(r, DT).some((e) => e.type === "blast")).toBe(true);
    expect(m.health).toBeLessThan(1000);
    expect(m.x).toBeCloseTo(60 + POWERS.slam.push);
    expect(run(r, 1).some((e) => e.type === "blast")).toBe(false);
  });
});

describe("weaknesses", () => {
  const hurt = (power: "ice" | "fire", stage: number) => {
    const r = field(power);
    r.stage = stage;
    const boss = sturdyBoss(r);
    run(r, 0.9);
    return { lost: 1000 - boss.health, shown: boss.weakFlash > 0 };
  };
  it("doubles ice against the boss of stage 8 and fire against that of stage 9", () => {
    expect(hurt("ice", 8).lost).toBeCloseTo(hurt("ice", 7).lost * WEAK_FACTOR);
    expect(hurt("fire", 9).lost).toBeCloseTo(hurt("fire", 7).lost * WEAK_FACTOR);
    expect(hurt("ice", 9).lost).toBeCloseTo(hurt("ice", 7).lost);
    expect([hurt("ice", 8).shown, hurt("ice", 7).shown]).toEqual([true, false]);
  });
  it("grows with the damage upgrade", () => {
    const lost = (damage: number) => {
      const r = field("slam");
      r.player.damage = damage;
      const m = sturdy(r, 60, 0);
      run(r, DT);
      return 1000 - m.health;
    };
    expect(lost(1.5)).toBeCloseTo(lost(0.75) * 2);
  });
});

describe("input", () => {
  const views = [viewFor(360, 640, 1), viewFor(412, 780, 1), viewFor(800, 360, 1)];
  const middle = (r: { x: number; y: number; w: number; h: number }) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });
  it.each(views)("switches with the button and chooses with the cards (%o)", (view) => {
    expect(commandForTap("play", middle(swapButton(view)), view, 2)).toBe("swap");
    expect(commandForTap("play", middle(swapButton(view)), view, 1)).toBe("steer");
    powerRects(view, 3).forEach((r, i) => {
      expect(commandForTap("cleared", middle(r), view, 3)).toEqual({ power: i });
      expect(r.x).toBeGreaterThanOrEqual(0);
      expect(r.x + r.w).toBeLessThanOrEqual(view.width);
      expect(r.y + r.h).toBeLessThanOrEqual(view.height);
    });
    expect(commandForTap("cleared", { x: 5, y: 60 }, view, 3)).toBe("start");
  });
  it("has keys for both", () => {
    expect(commandForKey("play", "e")).toBe("swap");
    expect(commandForKey("cleared", "2")).toEqual({ power: 1 });
    expect(commandForKey("cleared", "enter")).toBe("start");
  });
});

describe("test addresses", () => {
  it("name the powers, only while developing", () => {
    expect(testPowers("?kraft=is", true)).toEqual(["ice"]);
    expect(testPowers("?kraft=slag", true)).toEqual(["slam"]);
    expect(testPowers("?kraft=eld", true)).toEqual(["fire"]);
    expect(testPowers("?kraft=alla", true)).toEqual(["ice", "slam", "fire"]);
    for (const search of ["", "?kraft=sten"]) expect(testPowers(search, true)).toBeNull();
    expect(testPowers("?kraft=is", false)).toBeNull();
  });
});
