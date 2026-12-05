import { describe, expect, it } from "vitest";
import { applyChoice, applyUpgrade, describeChoice, offerUpgrades, UPGRADES, upgradeById } from "../../src/game/upgrades";
import { quietRound } from "../helpers";

describe("upgrades", () => {
  it("are the ten from the specifications with their highest steps", () => {
    expect(UPGRADES.map((u) => [u.name, u.maxStep])).toEqual([
      ["SNABBARE SKOTT", 6], ["FLER SKOTT", 5], ["STARKARE SKOTT", 6], ["GENOMSKOTT", 4], ["SKÖLDRING", 6],
      ["STÖTVÅG", 4], ["RAKETSKOR", 4], ["MAGNET", 4], ["EXTRA LIV", 5], ["KRAFTSKÖLD", 3],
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
    r.weapons[0]!.step = 5;
    expect(offerUpgrades(r).sort()).toEqual(["magnet", "speed"]);
  });
  it("offers nothing when all are done", () => {
    const r = quietRound();
    for (const u of UPGRADES) r.upgradeSteps[u.id] = u.maxStep;
    r.weapons[0]!.step = 5;
    expect(offerUpgrades(r)).toEqual([]);
  });
  it.each([
    ["rate", "shotDelay", 0.7 * 0.82], ["multi", "shotsPerVolley", 2], ["power", "damage", 1.25],
    ["pierce", "pierce", 1], ["orbit", "orbs", 1], ["nova", "blastStep", 1],
    ["speed", "speed", 95 * 1.13], ["magnet", "pickupReach", 67.5], ["shield", "shield", 1],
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

describe("weapons among the choices", () => {
  const all = (r: ReturnType<typeof quietRound>) => {
    const seen = new Set<string>();
    for (let i = 0; i < 400; i++) for (const id of offerUpgrades(r)) seen.add(id);
    return seen;
  };
  it("offers unlocked weapons only", () => {
    const r = quietRound();
    r.available = ["shot", "laser"];
    const seen = all(r);
    expect(seen.has("weapon:laser")).toBe(true);
    expect(seen.has("weapon:mine")).toBe(false);
  });
  it("offers no new weapon beyond four", () => {
    const r = quietRound();
    r.available = ["shot", "rocket", "laser", "lightning", "saw"];
    for (const id of ["rocket", "laser", "lightning"] as const) applyChoice(r, `weapon:${id}`);
    expect(all(r).has("weapon:saw")).toBe(false);
    expect(all(r).has("weapon:laser")).toBe(true);
  });
  it("adds a new weapon, then strengthens it up to step five", () => {
    const r = quietRound();
    r.available = ["shot", "laser"];
    expect(describeChoice(r, "weapon:laser").tag).toBe("NYTT VAPEN");
    applyChoice(r, "weapon:laser");
    expect(describeChoice(r, "weapon:laser").tag).toBe("steg 2");
    for (let i = 0; i < 4; i++) applyChoice(r, "weapon:laser");
    expect(r.weapons[1]).toMatchObject({ id: "laser", step: 5 });
    expect(all(r).has("weapon:laser")).toBe(false);
  });
  it("leaves out shot upgrades without normal shots", () => {
    const r = quietRound();
    r.weapons = [{ id: "mine", step: 1, timer: 0 }];
    const seen = all(r);
    expect(seen.has("multi")).toBe(false);
    expect(seen.has("pierce")).toBe(false);
    expect(seen.has("rate")).toBe(true);
  });
});
