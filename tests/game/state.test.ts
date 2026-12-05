import { describe, expect, it } from "vitest";
import { createRound, nextCrystalsNeeded } from "../../src/game/state";

describe("new round", () => {
  it("starts with the prototype's values", () => {
    const r = createRound(1);
    expect(r).toMatchObject({ time: 0, kills: 0, level: 1, crystalProgress: 0, crystalsNeeded: 5, nextBossAt: 90 });
    expect(r.player).toMatchObject({
      health: 100, maxHealth: 100, speed: 95, shotDelay: 0.7, shotsPerVolley: 1,
      damage: 0.75, pierce: 0, orbs: 0, blastStep: 0, pickupReach: 45,
    });
    expect(r.monsters).toEqual([]);
  });
  it("needs more crystals for every level", () => {
    expect(nextCrystalsNeeded(5)).toBe(9);
    expect(nextCrystalsNeeded(9)).toBe(13);
  });
});
