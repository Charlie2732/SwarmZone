import { describe, expect, it } from "vitest";
import { applyUpgrade, offerUpgrades, UPGRADES, upgradeById } from "../../src/game/upgrades";
import { quietRound } from "../helpers";

describe("upgrades", () => {
  it("are the nine from the specification with their highest steps", () => {
    expect(UPGRADES.map((u) => [u.name, u.maxStep])).toEqual([
      ["SNABBARE SKOTT", 6], ["FLER SKOTT", 5], ["STARKARE SKOTT", 6], ["GENOMSKOTT", 4], ["SKÖLDRING", 6],
      ["STÖTVÅG", 4], ["RAKETSKOR", 4], ["MAGNET", 4], ["EXTRA LIV", 5],
    ]);
  });
  it("offers three different ones", () => {
    expect(new Set(offerUpgrades(quietRound())).size).toBe(3);
  });
  it("leaves out those at their highest step", () => {
    const r = quietRound();
    for (const u of UPGRADES) r.upgradeSteps[u.id] = u.maxStep;
    r.upgradeSteps.magnet = 0;
    r.upgradeSteps.speed = 1;
    expect(offerUpgrades(r).sort()).toEqual(["magnet", "speed"]);
  });
  it("offers nothing when all are done", () => {
    const r = quietRound();
    for (const u of UPGRADES) r.upgradeSteps[u.id] = u.maxStep;
    expect(offerUpgrades(r)).toEqual([]);
  });
  it.each([
    ["rate", "shotDelay", 0.7 * 0.82], ["multi", "shotsPerVolley", 2], ["power", "damage", 1.25],
    ["pierce", "pierce", 1], ["orbit", "orbs", 1], ["nova", "blastStep", 1],
    ["speed", "speed", 95 * 1.13], ["magnet", "pickupReach", 67.5],
  ] as const)("%s changes %s", (id, field, value) => {
    const r = quietRound();
    applyUpgrade(r, id);
    expect(r.player[field]).toBeCloseTo(value);
    expect(r.upgradeSteps[id]).toBe(1);
  });
  it("extra life raises the maximum and heals fully", () => {
    const r = quietRound();
    r.player.health = 10;
    applyUpgrade(r, "heart");
    expect(r.player).toMatchObject({ health: 125, maxHealth: 125 });
    expect(upgradeById("heart").name).toBe("EXTRA LIV");
  });
});
