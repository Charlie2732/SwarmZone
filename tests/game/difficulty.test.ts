import { describe, expect, it } from "vitest";
import { createMonster, updateSpawning } from "../../src/game/monsters";
import { addMonster, DT, quietRound, VIEW } from "../helpers";

const STAGE_NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

/** How many monsters arrive between two times in a stage. */
function arrivals(stage: number, from: number, to: number): number {
  const r = quietRound();
  r.stage = stage;
  r.nextBossAt = Infinity;
  r.spawnTimer = 0;
  let count = 0;
  for (r.time = from; r.time < to; r.time += DT) {
    updateSpawning(r, VIEW, DT, []);
    count += r.monsters.length;
    r.monsters = [];
  }
  return count;
}

function room(stage: number): number {
  const r = quietRound();
  r.stage = stage;
  r.nextBossAt = Infinity;
  for (let i = 0; i < 200; i++) {
    r.spawnTimer = 0;
    updateSpawning(r, VIEW, DT, []);
  }
  return r.monsters.length;
}

function batShare(stage: number): number {
  const r = quietRound();
  r.stage = stage;
  r.nextBossAt = Infinity;
  r.time = 60;
  let bats = 0;
  for (let i = 0; i < 2000; i++) {
    r.spawnTimer = 0;
    r.monsters = [];
    updateSpawning(r, VIEW, DT, []);
    if (r.monsters[0]!.kind === "bat") bats++;
  }
  return bats / 2000;
}

describe("difficulty", () => {
  it("brings about 55 monsters before the first boss, not nearly 100", () => {
    expect(arrivals(1, 0, 90)).toBeGreaterThan(45);
    expect(arrivals(1, 0, 90)).toBeLessThan(65);
  });
  it("brings more of them in every stage", () => {
    const counts = STAGE_NUMBERS.map((stage) => arrivals(stage, 300, 360));
    counts.slice(1).forEach((count, i) => expect(count).toBeGreaterThan(counts[i]!));
  });
  it("allows more at once in every stage, from 38 up to 146", () => {
    const limits = STAGE_NUMBERS.map(room);
    expect(limits[0]).toBe(38);
    expect(limits[9]).toBe(146);
    limits.slice(1).forEach((limit, i) => expect(limit).toBeGreaterThan(limits[i]!));
  });
  it("has few bats at first", () => {
    expect(batShare(1)).toBeCloseTo(0.2, 1);
    expect(batShare(6)).toBeCloseTo(0.45, 1);
  });
  it("starts with a weaker boss and ends about as strong as before", () => {
    const first = createMonster("boss", 0, 0, 90, 1);
    expect(first.health).toBeLessThan(70);
    expect(first.contactDamage).toBe(18);
    expect(first.speed).toBeLessThan(40);
    const last = createMonster("boss", 0, 0, 0, 10);
    expect(last.health).toBeGreaterThan(260);
    expect(last.contactDamage).toBeGreaterThan(48);
  });
  it("makes every boss much harder than the one before, also when met at the same time", () => {
    const bosses = STAGE_NUMBERS.map((stage) => createMonster("boss", 0, 0, 90, stage));
    bosses.slice(1).forEach((boss, i) => {
      expect(boss.health).toBeGreaterThan(bosses[i]!.health * 1.09);
      expect(boss.contactDamage).toBeGreaterThan(bosses[i]!.contactDamage);
      expect(boss.speed).toBeGreaterThan(bosses[i]!.speed);
    });
  });
  it("keeps bosses out of the count", () => {
    const r = quietRound();
    for (let i = 0; i < 37; i++) addMonster(r, "blob", 500 + i, 500);
    addMonster(r, "boss", 900, 900);
    r.nextBossAt = Infinity;
    r.spawnTimer = 0;
    updateSpawning(r, VIEW, DT, []);
    expect(r.monsters).toHaveLength(39);
  });
});
