import { describe, expect, it } from "vitest";
import { ARMS, WEAPON_IDS, type WeaponId } from "../../src/game/arms";
import type { GameEvent } from "../../src/game/events";
import { dronePositions } from "../../src/game/arsenal";
import { createRound } from "../../src/game/state";
import { step } from "../../src/game/step";
import { ARSENAL } from "../../src/game/tuning";
import { testWeapons } from "../../src/storage/testmode";
import { addMonster, DT, STILL, VIEW } from "../helpers";

function armed(id: WeaponId) {
  const r = createRound(1, id, [id]);
  r.spawnTimer = 1e9;
  r.nextBossAt = Infinity;
  r.heartAt = r.bombAt = Infinity;
  return r;
}
const tough = (r: ReturnType<typeof armed>, x: number, y: number, kind: "blob" | "boss" = "blob") => {
  const m = addMonster(r, kind, x, y);
  m.health = m.maxHealth = 100;
  m.speed = 0;
  return m;
};
function run(r: ReturnType<typeof armed>, seconds: number, move = STILL) {
  const events: GameEvent[] = [];
  for (let i = 0; i < Math.round(seconds / DT); i++) events.push(...step(r, move, VIEW, DT));
  return events;
}

describe("new weapons", () => {
  it("are among the eight that can be offered", () => {
    expect(WEAPON_IDS).toHaveLength(8);
    expect([ARMS.flame.name, ARMS.drone.name]).toEqual(["ELDKASTARE", "DRÖNARE"]);
  });
});

describe("flamethrower", () => {
  it("burns what lies the way the player goes, not what lies behind", () => {
    const r = armed("flame");
    const ahead = tough(r, 0, -60);
    const behind = tough(r, 0, 60);
    r.player.aim = { x: 0, y: -1 };
    const events = run(r, 0.05);
    expect(ahead.health).toBeLessThan(100);
    expect(behind.health).toBe(100);
    expect(events.some((e) => e.type === "torch")).toBe(true);
  });
  it("reaches far and holds what it burns at a distance, though not a boss", () => {
    const r = armed("flame");
    const far = tough(r, 150, 0);
    const boss = tough(r, 120, 30, "boss");
    run(r, 0.05);
    expect(far.health).toBeLessThan(100);
    expect(far.x).toBeGreaterThan(150);
    expect([boss.x, boss.y]).toEqual([120, 30]);
  });
  it("stops a walking monster from reaching the player", () => {
    const r = armed("flame");
    const walker = tough(r, 120, 0);
    walker.speed = 40;
    run(r, 3);
    expect(walker.x).toBeGreaterThan(90);
  });
  it("is strong but not overpowering at first, and grows with every card", () => {
    const harm = (step: number) => {
      const r = armed("flame");
      r.weapons[0]!.step = step;
      const boss = tough(r, 80, 0, "boss");
      run(r, 3);
      return (100 - boss.health) / 3;
    };
    expect(harm(1)).toBeGreaterThan(1.3);
    expect(harm(1)).toBeLessThan(1.8);
    expect(harm(5)).toBeGreaterThan(harm(1) * 2);
    expect(ARSENAL.flame.range + 4 * ARSENAL.flame.rangePerStep).toBe(210);
  });
  it("keeps the last direction while standing still", () => {
    const r = armed("flame");
    r.weapons[0]!.timer = 1e9;
    run(r, 0.2, { x: -1, y: 0 });
    run(r, 0.2);
    expect(r.player.aim).toEqual({ x: -1, y: 0 });
  });
  it("stays quiet with nothing within reach", () => {
    const r = armed("flame");
    tough(r, ARSENAL.flame.range + 60, 0);
    expect(run(r, 0.5).some((e) => e.type === "torch")).toBe(false);
  });
});

describe("drone", () => {
  it("flies beside the player and shoots what is near it", () => {
    const r = armed("drone");
    const m = tough(r, 100, 0);
    const events = run(r, 0.05);
    expect(m.health).toBeLessThan(100);
    const zap = events.find((e) => e.type === "zap");
    const [drone] = dronePositions(r, r.weapons[0]!);
    expect(zap).toMatchObject({ toX: 100, toY: 0 });
    expect(Math.hypot(drone!.x, drone!.y)).toBeCloseTo(ARSENAL.drone.orbit);
  });
  it("is only ever one", () => {
    const r = armed("drone");
    for (const step of [1, 3, 5]) {
      r.weapons[0]!.step = step;
      expect(dronePositions(r, r.weapons[0]!)).toHaveLength(1);
    }
  });
  it("stays once chosen, and is weaker than the normal shots", () => {
    const r = armed("drone");
    const m = tough(r, 100, 0);
    run(r, 30);
    const before = m.health;
    expect(run(r, 2).some((e) => e.type === "zap")).toBe(true);
    expect((before - m.health) / 2).toBeLessThan(ARSENAL.shot.damage / ARSENAL.shot.delay);
    expect(dronePositions(r, r.weapons[0]!)).toHaveLength(1);
  });
  it("waits with nothing within reach", () => {
    const r = armed("drone");
    tough(r, ARSENAL.drone.range + 120, 0);
    expect(run(r, 1).some((e) => e.type === "zap")).toBe(false);
  });
});

describe("trying them", () => {
  it("has a test address on the development server only", () => {
    expect(testWeapons("?vapen", true)).toBe(true);
    expect(testWeapons("?vapen", false)).toBe(false);
    expect(testWeapons("", true)).toBe(false);
  });
});
