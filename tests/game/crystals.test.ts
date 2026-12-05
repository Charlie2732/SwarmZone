import { describe, expect, it } from "vitest";
import { collectCrystals, dropCrystal, levelDue, takeLevel } from "../../src/game/crystals";
import type { GameEvent } from "../../src/game/events";
import { DT, quietRound } from "../helpers";

describe("crystals", () => {
  it("stay put beyond reach", () => {
    const r = quietRound();
    dropCrystal(r, 60, 0, 1);
    collectCrystals(r, 1, []);
    expect(r.crystals[0]!.x).toBe(60);
  });
  it("are drawn in and counted", () => {
    const r = quietRound();
    dropCrystal(r, 40, 0, 3);
    const events: GameEvent[] = [];
    for (let i = 0; i < 30; i++) collectCrystals(r, DT, events);
    expect(r.crystals).toEqual([]);
    expect(r.crystalProgress).toBe(3);
    expect(events).toEqual([{ type: "crystal", value: 3 }]);
  });
  it("are limited to 300, oldest removed first", () => {
    const r = quietRound();
    for (let i = 0; i < 301; i++) dropCrystal(r, 1000 + i, 0, 1);
    expect(r.crystals).toHaveLength(300);
    expect(r.crystals[0]!.x).toBe(1001);
  });
});

describe("crystal lifetime", () => {
  const wait = (r: ReturnType<typeof quietRound>, seconds: number) => {
    for (let i = 0; i < seconds * 10; i++) collectCrystals(r, 0.1, []);
  };
  it("removes a crystal left lying for 10 seconds, without counting it", () => {
    const r = quietRound();
    dropCrystal(r, 500, 0, 1);
    wait(r, 9.8);
    expect(r.crystals).toHaveLength(1);
    wait(r, 0.4);
    expect(r.crystals).toEqual([]);
    expect(r.crystalProgress).toBe(0);
  });
  it("counts each crystal from when it was dropped", () => {
    const r = quietRound();
    dropCrystal(r, 500, 0, 1);
    wait(r, 6);
    dropCrystal(r, 600, 0, 2);
    wait(r, 5);
    expect(r.crystals.map((c) => c.value)).toEqual([2]);
  });
  it("lets a crystal already being drawn in arrive", () => {
    const r = quietRound();
    dropCrystal(r, 40, 0, 1);
    r.crystals[0]!.age = 9.99;
    wait(r, 1);
    expect(r.crystalProgress).toBe(1);
  });
});

describe("levels", () => {
  it("is due when enough is collected, keeping the surplus", () => {
    const r = quietRound();
    r.crystalProgress = 7;
    expect(levelDue(r)).toBe(true);
    takeLevel(r);
    expect(r).toMatchObject({ level: 2, crystalProgress: 2, crystalsNeeded: 9 });
    expect(levelDue(r)).toBe(false);
  });
});
