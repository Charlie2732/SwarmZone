import { describe, expect, it } from "vitest";
import type { GameEvent } from "../../src/game/events";
import { createMonster, moveMonsters, updateSpawning } from "../../src/game/monsters";
import { addMonster, DT, quietRound, VIEW } from "../helpers";

function kindsSpawned(time: number): Set<string> {
  const r = quietRound();
  r.nextBossAt = 1e9;
  const kinds = new Set<string>();
  for (let i = 0; i < 300; i++) {
    r.time = time;
    r.spawnTimer = 0;
    r.monsters = [];
    updateSpawning(r, VIEW, DT, []);
    kinds.add(r.monsters[0]!.kind);
  }
  return kinds;
}

describe("spawning", () => {
  it("adds only blobs at the start", () => expect(kindsSpawned(10)).toEqual(new Set(["blob"])));
  it("adds bats after 30 s", () => expect(kindsSpawned(40)).toEqual(new Set(["blob", "bat"])));
  it("adds tanks after 75 s", () => expect(kindsSpawned(80)).toEqual(new Set(["blob", "bat", "tank"])));
  it("spawns outside the screen", () => {
    const r = quietRound();
    r.spawnTimer = 0;
    updateSpawning(r, VIEW, DT, []);
    const m = r.monsters[0]!;
    expect(Math.hypot(m.x, m.y)).toBeCloseTo(Math.hypot(360, 640) / 2 + 30);
  });
  it("arrives more often as time passes, down to a floor", () => {
    const r = quietRound();
    r.nextBossAt = 1e9;
    r.spawnTimer = 0;
    updateSpawning(r, VIEW, DT, []);
    expect(r.spawnTimer).toBeCloseTo(1.15 * 1.8, 2);
    r.time = 1000;
    r.spawnTimer = 0;
    updateSpawning(r, VIEW, DT, []);
    expect(r.spawnTimer).toBeCloseTo(0.18 * 1.8);
  });
  it("stops at 170 ordinary monsters in the last stage", () => {
    const r = quietRound();
    r.stage = 10;
    for (let i = 0; i < 170; i++) addMonster(r, "blob", 500 + i, 500);
    r.spawnTimer = 0;
    updateSpawning(r, VIEW, DT, []);
    expect(r.monsters).toHaveLength(170);
  });
});

describe("monster strength", () => {
  it("grows in health with time", () => {
    expect(createMonster("blob", 0, 0, 0).health).toBeCloseTo(1.6);
    expect(createMonster("blob", 0, 0, 110).health).toBeCloseTo(3.2);
  });
  it("grows in speed for six minutes only", () => {
    expect(createMonster("bat", 0, 0, 360).speed).toBeCloseTo(124);
    expect(createMonster("bat", 0, 0, 900).speed).toBeCloseTo(124);
  });
});

describe("chasing", () => {
  it("moves toward the player", () => {
    const r = quietRound();
    const m = addMonster(r, "blob", 100, 0);
    moveMonsters(r, VIEW, 1, []);
    expect(m.x).toBeCloseTo(66);
  });
  it("drains health while touching and reports it", () => {
    const r = quietRound();
    addMonster(r, "blob", 5, 0);
    const events: GameEvent[] = [];
    moveMonsters(r, VIEW, 0.1, events);
    expect(r.player.health).toBeCloseTo(100 - 12 * 0.1 * 3);
    expect(events.some((e) => e.type === "damaged")).toBe(true);
  });
  it("keeps monsters apart", () => {
    const r = quietRound();
    const a = addMonster(r, "blob", 100, 0), b = addMonster(r, "blob", 101, 0);
    moveMonsters(r, VIEW, DT, []);
    expect(Math.abs(b.x - a.x)).toBeGreaterThan(1);
  });
  it("brings a monster left far behind to the other side, closer", () => {
    const r = quietRound();
    const m = addMonster(r, "blob", 2000, 0);
    moveMonsters(r, VIEW, DT, []);
    expect(m.x).toBeLessThan(0);
    expect(Math.abs(m.x)).toBeLessThan(2000);
  });
});
