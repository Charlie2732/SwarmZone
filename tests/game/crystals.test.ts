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
