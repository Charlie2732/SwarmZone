import { describe, expect, it } from "vitest";
import type { GameEvent } from "../../src/game/events";
import { updateSpawning } from "../../src/game/monsters";
import type { Round } from "../../src/game/state";
import { damageMonster } from "../../src/game/weapons";
import { addMonster, DT, quietRound, VIEW } from "../helpers";

const bosses = (r: Round) => r.monsters.filter((m) => m.kind === "boss");

describe("boss", () => {
  it("arrives at 01:30 and every 90 s after, also if the last one lives", () => {
    const r = quietRound();
    const events: GameEvent[] = [];
    r.time = 89.9;
    updateSpawning(r, VIEW, DT, events);
    expect(bosses(r)).toHaveLength(0);
    r.time = 90;
    updateSpawning(r, VIEW, DT, events);
    updateSpawning(r, VIEW, DT, events);
    expect(bosses(r)).toHaveLength(1);
    r.time = 180;
    updateSpawning(r, VIEW, DT, events);
    expect(bosses(r)).toHaveLength(2);
    expect(events.filter((e) => e.type === "bossArrived")).toHaveLength(2);
  });
  it("arrives even when the swarm is full", () => {
    const r = quietRound();
    for (let i = 0; i < 170; i++) addMonster(r, "blob", 900, i);
    r.time = 90;
    updateSpawning(r, VIEW, DT, []);
    expect(bosses(r)).toHaveLength(1);
  });
  it("pays out and heals when defeated, once", () => {
    const r = quietRound();
    const boss = addMonster(r, "boss", 100, 0);
    r.player.health = 30;
    const events: GameEvent[] = [];
    damageMonster(r, boss, 1000, events);
    damageMonster(r, boss, 1000, events);
    expect(r.crystals).toHaveLength(15);
    expect(r.crystals.every((c) => c.value === 2)).toBe(true);
    expect(r.player.health).toBe(70);
    expect(r.kills).toBe(1);
    expect(events.filter((e) => e.type === "bossDefeated")).toHaveLength(1);
  });
  it("never heals above the maximum", () => {
    const r = quietRound();
    damageMonster(r, addMonster(r, "boss", 100, 0), 1000, []);
    expect(r.player.health).toBe(100);
  });
});
