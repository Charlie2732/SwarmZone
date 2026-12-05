import { describe, expect, it } from "vitest";
import type { GameEvent } from "../../src/game/events";
import type { Round } from "../../src/game/state";
import { moveShots, orbPosition, updateBlast, updateOrbs } from "../../src/game/weapons";
import { updateWeapons } from "../../src/game/arsenal";
import { addMonster, DT, quietRound } from "../helpers";

function shoot(round: Round, events: GameEvent[] = []) {
  round.weapons[0]!.timer = 0;
  updateWeapons(round, DT, events);
  for (let i = 0; i < 60; i++) moveShots(round, DT, events);
}

describe("weapon", () => {
  it("fires at the nearest monster by itself", () => {
    const r = quietRound();
    addMonster(r, "blob", 200, 0);
    addMonster(r, "blob", 0, -100);
    r.weapons[0]!.timer = 0;
    const events: GameEvent[] = [];
    updateWeapons(r, DT, events);
    expect(r.shots).toHaveLength(1);
    expect(r.shots[0]!.vy).toBeCloseTo(-260);
    expect(r.weapons[0]!.timer).toBeCloseTo(0.7);
    expect(events).toEqual([expect.objectContaining({ type: "shot" })]);
  });
  it("holds fire when nothing is within range", () => {
    const r = quietRound();
    addMonster(r, "blob", 300, 0);
    r.weapons[0]!.timer = 0;
    updateWeapons(r, DT, []);
    expect(r.shots).toEqual([]);
  });
  it("damages, reports the hit and uses up the shot", () => {
    const r = quietRound();
    const m = addMonster(r, "tank", 50, 0);
    const events: GameEvent[] = [];
    shoot(r, events);
    expect(m.health).toBeCloseTo(5.25);
    expect(events.filter((e) => e.type === "hit")).toHaveLength(1);
    expect(r.shots.filter((s) => s.timeLeft > 0)).toEqual([]);
  });
  it("counts a kill and drops a crystal", () => {
    const r = quietRound();
    addMonster(r, "bat", 50, 0).health = 0.5;
    const events: GameEvent[] = [];
    shoot(r, events);
    expect(r.kills).toBe(1);
    expect(r.crystals).toEqual([expect.objectContaining({ value: 1 })]);
    expect(events.some((e) => e.type === "kill")).toBe(true);
  });
  it("gives tougher monsters more valuable crystals", () => {
    const r = quietRound();
    addMonster(r, "tank", 50, 0).health = 0.5;
    shoot(r);
    expect(r.crystals[0]!.value).toBe(3);
  });
  it("lets shots expire", () => {
    const r = quietRound();
    r.shots.push({ x: 0, y: 0, vx: 260, vy: 0, timeLeft: 1.1, pierceLeft: 0, damage: 1, alreadyHit: new Set() });
    moveShots(r, 1.2, []);
    expect(r.shots[0]!.timeLeft).toBeLessThanOrEqual(0);
  });
});

describe("weapon upgrades", () => {
  it("fires several shots in a spread", () => {
    const r = quietRound();
    r.player.shotsPerVolley = 3;
    addMonster(r, "blob", 100, 0);
    r.weapons[0]!.timer = 0;
    updateWeapons(r, DT, []);
    expect(r.shots).toHaveLength(3);
    expect(r.shots[0]!.vy).toBeLessThan(0);
    expect(r.shots[2]!.vy).toBeGreaterThan(0);
  });
  it("passes through monsters with pierce", () => {
    const r = quietRound();
    r.player.pierce = 1;
    const a = addMonster(r, "tank", 50, 0), b = addMonster(r, "tank", 100, 0), c = addMonster(r, "tank", 150, 0);
    shoot(r);
    expect([a.health, b.health, c.health]).toEqual([5.25, 5.25, 6]);
  });
  it("damages with circling orbs, with a pause between hits", () => {
    const r = quietRound();
    r.player.orbs = 1;
    const orb = orbPosition(r, 0);
    const m = addMonster(r, "tank", orb.x, orb.y);
    updateOrbs(r, 0, []);
    updateOrbs(r, 0, []);
    expect(m.health).toBeCloseTo(6 - 1.2);
  });
  it("releases a recurring shock wave", () => {
    const r = quietRound();
    r.player.blastStep = 1;
    r.blastTimer = 0;
    const near = addMonster(r, "tank", 60, 0), far = addMonster(r, "tank", 400, 0);
    const events: GameEvent[] = [];
    updateBlast(r, DT, events);
    expect(near.health).toBeCloseTo(4.125);
    expect(far.health).toBe(6);
    expect(r.blastTimer).toBeCloseTo(4.5);
    expect(events).toContainEqual(expect.objectContaining({ type: "blast", radius: 84 }));
  });
});
