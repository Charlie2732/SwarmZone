import { describe, expect, it } from "vitest";
import type { GameEvent } from "../../src/game/events";
import { createMonster } from "../../src/game/monsters";
import { advance, createGame } from "../../src/game/screens";
import type { Round } from "../../src/game/state";
import { step } from "../../src/game/step";
import { ATTACKS, BOSS_ATTACKS } from "../../src/game/tuning";
import { damageMonster } from "../../src/game/weapons";
import { DT, quietRound, STILL, VIEW } from "../helpers";

function fight(stage: number, distance = 200) {
  const r = quietRound();
  r.stage = stage;
  r.nextBossAt = Infinity;
  r.player.health = r.player.maxHealth = 1e6;
  const boss = createMonster("boss", distance, 0, 0, stage);
  boss.speed = 0;
  r.monsters.push(boss);
  return { r, boss };
}

function run(r: Round, seconds: number, move = STILL): GameEvent[] {
  const events: GameEvent[] = [];
  for (let i = 0; i < Math.round(seconds / DT); i++) {
    r.spawnTimer = 1e9;
    r.weapons[0]!.timer = 1e9;
    events.push(...step(r, move, VIEW, DT));
  }
  return events;
}

const beforeFirst = ATTACKS.firstWait - 0.1;
const afterWarning = ATTACKS.firstWait + ATTACKS.slam.warning + 0.1;

describe("boss attacks", () => {
  it("leave the first boss without any", () => {
    const { r, boss } = fight(1);
    expect(boss.attack).toBeNull();
    expect(run(r, 20).filter((e) => e.type === "windup")).toEqual([]);
  });
  it("are given to every later boss", () => {
    for (let stage = 2; stage <= 10; stage++) expect(BOSS_ATTACKS[stage - 1]!.attacks.length).toBeGreaterThan(0);
  });
  it("are announced before anything happens", () => {
    const { r } = fight(4);
    expect(run(r, beforeFirst)).not.toContainEqual({ type: "windup" });
    expect(run(r, 0.2)).toContainEqual({ type: "windup" });
    expect(r.hostiles).toEqual([]);
    run(r, ATTACKS.ring.warning);
    expect(r.hostiles).toHaveLength(ATTACKS.ring.count);
  });
  it("wait while the boss is far away", () => {
    const { r } = fight(4, 2000);
    expect(run(r, 10)).not.toContainEqual({ type: "windup" });
  });
  it("charge in the direction chosen when the warning began", () => {
    const { r, boss } = fight(2);
    run(r, ATTACKS.firstWait + 0.05);
    r.player.y = 150;
    run(r, ATTACKS.charge.warning + ATTACKS.charge.time);
    expect(boss.x).toBeLessThan(70);
    expect(Math.abs(boss.y)).toBeLessThan(1);
  });
  it("throw ice that hurts and slows", () => {
    const { r } = fight(3, 120);
    const events = run(r, ATTACKS.firstWait + ATTACKS.frost.warning + 1.2);
    expect(events.some((e) => e.type === "damaged")).toBe(true);
    expect(r.player.slowed).toBeGreaterThan(0);
    const from = r.player.x;
    r.hostiles = [];
    run(r, DT, { x: -1, y: 0 });
    expect(from - r.player.x).toBeCloseTo(r.player.speed * ATTACKS.frost.slowTo * DT);
  });
  it("slam only what is near", () => {
    for (const [distance, hurt] of [[80, true], [250, false]] as const) {
      const { r } = fight(6, distance);
      const events = run(r, afterWarning);
      expect(events.some((e) => e.type === "explosion")).toBe(true);
      expect(r.player.health < 1e6).toBe(hurt);
    }
  });
  it("call small monsters", () => {
    const { r } = fight(7);
    run(r, afterWarning);
    expect(r.monsters.filter((m) => m.kind !== "boss")).toHaveLength(ATTACKS.summon.count);
  });
  it("leave fire that burns whoever stands in it, and goes out", () => {
    const { r } = fight(8, 900);
    run(r, 1);
    expect(r.fires.length).toBeGreaterThan(0);
    const fire = r.fires[0]!;
    r.player.x = fire.x;
    r.player.y = fire.y;
    r.monsters = [];
    const before = r.player.health;
    run(r, 0.5);
    expect(r.player.health).toBeLessThan(before);
    run(r, ATTACKS.fire.life);
    expect(r.fires).toEqual([]);
  });
  it("hit harder in later stages", () => {
    const damage = (stage: number) => {
      const { r } = fight(stage);
      run(r, ATTACKS.firstWait + ATTACKS.ring.warning + 0.1);
      return r.hostiles[0]!.damage;
    };
    expect(damage(8)).toBeGreaterThan(damage(4));
  });
  it("are cleared away with the stage", () => {
    const game = createGame(0, ["shot", "rocket", "laser", "lightning", "saw", "mine"]);
    game.screen = "play";
    const { r, boss } = fight(3);
    game.round = r;
    r.crystalsNeeded = 1000;
    r.hostiles.push({ x: 900, y: 0, vx: 0, vy: 0, life: 9, damage: 1, kind: "frost" });
    r.fires.push({ x: 900, y: 0, life: 9, damage: 1 });
    r.player.slowed = 2;
    damageMonster(r, boss, 1e9, []);
    advance(game, STILL, VIEW, DT);
    expect(game.screen).toBe("cleared");
    expect([r.hostiles, r.fires, r.player.slowed]).toEqual([[], [], 0]);
  });
});
