import { describe, expect, it } from "vitest";
import { addWeapon, moveHazards, updateWeapons } from "../../src/game/arsenal";
import { WEAPON_IDS, type WeaponId } from "../../src/game/arms";
import type { GameEvent } from "../../src/game/events";
import { createRound, type Round } from "../../src/game/state";
import { step } from "../../src/game/step";
import { addMonster, DT, quietRound, VIEW } from "../helpers";

function armed(id: WeaponId, level = 1): Round {
  const r = quietRound();
  r.weapons = [{ id, step: level, timer: 0 }];
  return r;
}

function run(r: Round, seconds: number, events: GameEvent[] = []) {
  for (let i = 0; i < seconds / DT; i++) {
    updateWeapons(r, DT, events);
    moveHazards(r, DT, events);
    r.monsters = r.monsters.filter((m) => m.health > 0);
  }
  return events;
}

function fireOnce(r: Round, events: GameEvent[] = []) {
  updateWeapons(r, DT, events);
  return events;
}

const tough = (r: Round, x: number, y: number) => Object.assign(addMonster(r, "tank", x, y), { health: 100 });

describe("rocket", () => {
  it("seeks a monster and damages all close to the explosion", () => {
    const r = armed("rocket");
    const a = tough(r, 100, 0), b = tough(r, 125, 0), far = tough(r, -280, 0);
    const events = fireOnce(r);
    expect(r.rockets).toHaveLength(1);
    r.weapons[0]!.timer = 1e9;
    run(r, 1.5, events);
    expect(r.rockets).toHaveLength(0);
    expect(a.health).toBeCloseTo(97.8);
    expect(b.health).toBeCloseTo(97.8);
    expect(far.health).toBe(100);
    expect(events.some((e) => e.type === "explosion")).toBe(true);
  });
  it("takes a new target when the first one is gone", () => {
    const r = armed("rocket");
    const first = tough(r, 100, 0), second = tough(r, 0, 200);
    fireOnce(r);
    r.weapons[0]!.timer = 1e9;
    first.health = 0;
    run(r, 2.5);
    expect(second.health).toBeLessThan(100);
  });
});

describe("laser", () => {
  it("damages everything along the line and nothing beside or behind", () => {
    const r = armed("laser");
    const near = tough(r, 60, 0), far = tough(r, 250, 0), beside = tough(r, 150, 90), behind = tough(r, -100, 0);
    const events = fireOnce(r);
    expect([near.health, far.health, beside.health, behind.health]).toEqual([98.5, 98.5, 100, 100]);
    expect(events).toContainEqual(expect.objectContaining({ type: "laser" }));
  });
  it("is wider at higher steps", () => {
    const narrow = armed("laser", 1), wide = armed("laser", 5);
    for (const r of [narrow, wide]) {
      tough(r, 60, 0);
      tough(r, 200, 25);
      fireOnce(r);
    }
    expect(narrow.monsters[1]!.health).toBe(100);
    expect(wide.monsters[1]!.health).toBeLessThan(100);
  });
});

describe("lightning", () => {
  it("jumps between close monsters, never twice to the same", () => {
    const r = armed("lightning");
    const chain = [tough(r, 80, 0), tough(r, 150, 0), tough(r, 220, 0), tough(r, 290, 0)];
    fireOnce(r);
    expect(chain.map((m) => Math.round(m.health * 10))).toEqual([988, 988, 988, 1000]);
  });
  it("hits a lone monster once", () => {
    const r = armed("lightning", 5);
    const m = tough(r, 80, 0);
    fireOnce(r);
    expect(m.health).toBeCloseTo(100 - 1.2 * 2.2);
  });
});

describe("saw", () => {
  it("cuts a monster on the way out and on the way back, then returns", () => {
    const r = armed("saw");
    const m = tough(r, 60, 0);
    fireOnce(r);
    r.weapons[0]!.timer = 1e9;
    run(r, 3);
    expect(m.health).toBeCloseTo(100 - 2.4);
    expect(r.blades).toHaveLength(0);
  });
  it("throws more blades at higher steps", () => {
    const r = armed("saw", 5);
    tough(r, 60, 0);
    fireOnce(r);
    expect(r.blades).toHaveLength(3);
  });
});

describe("mines", () => {
  it("are laid without any monster, at most 25", () => {
    const r = armed("mine");
    run(r, 3);
    expect(r.mines.length).toBeGreaterThan(0);
    for (let i = 0; i < 40; i++) {
      r.weapons[0]!.timer = 0;
      updateWeapons(r, DT, []);
    }
    expect(r.mines).toHaveLength(25);
  });
  it("explode when a monster comes near, after arming", () => {
    const r = armed("mine");
    fireOnce(r);
    r.weapons[0]!.timer = 1e9;
    const m = tough(r, 10, 0);
    moveHazards(r, 0.1, []);
    expect(m.health).toBe(100);
    moveHazards(r, 0.5, []);
    expect(m.health).toBeCloseTo(97.5);
    expect(r.mines).toHaveLength(0);
  });
});

describe("all weapons", () => {
  it.each(["shot", "rocket", "laser", "lightning", "saw"] as const)("%s waits when nothing is in range", (id) => {
    const r = armed(id);
    expect(fireOnce(r)).toEqual([]);
    expect(r.weapons[0]!.timer).toBeLessThanOrEqual(0);
  });
  it("act each on their own timing", () => {
    const r = armed("laser");
    addWeapon(r, "mine");
    tough(r, 60, 0);
    const types = fireOnce(r).map((e) => e.type);
    expect(types).toContain("laser");
    expect(types).toContain("mine");
  });
  it("gain damage and speed from the shared upgrades", () => {
    const r = armed("laser");
    r.player.damage = 1.5;
    r.player.shotDelay = 0.35;
    const m = tough(r, 60, 0);
    fireOnce(r);
    expect(m.health).toBeCloseTo(97);
    expect(r.weapons[0]!.timer).toBeCloseTo(0.9);
  });
  it.each(WEAPON_IDS.filter((id) => id !== "flame"))("a round started with %s defeats monsters within a minute", (id) => {
    const r = createRound(11, id, [id]);
    r.player.health = r.player.maxHealth = 1e6;
    for (let i = 0; i < 60 * 60; i++) step(r, { x: Math.cos(i / 90), y: Math.sin(i / 90) }, VIEW, DT);
    expect(r.kills).toBeGreaterThanOrEqual(8);
  });
  // the flame goes where the player goes, so it has to be steered at the monsters
  it("a round started with flame defeats monsters within a minute when steered at them", () => {
    const r = createRound(11, "flame", ["flame"]);
    r.player.health = r.player.maxHealth = 1e6;
    for (let i = 0; i < 60 * 60; i++) {
      const { x, y } = r.player;
      const near = [...r.monsters].sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
      step(r, near ? { x: near.x - x, y: near.y - y } : { x: 1, y: 0 }, VIEW, DT);
    }
    expect(r.kills).toBeGreaterThanOrEqual(8);
  });
});
