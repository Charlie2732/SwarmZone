import { describe, expect, it } from "vitest";
import { createRound } from "../../src/game/state";
import { step } from "../../src/game/step";
import { addMonster, DT, VIEW } from "../helpers";

function play(seed: number, seconds: number) {
  const r = createRound(seed);
  for (let i = 0; i < seconds * 60; i++) step(r, { x: Math.cos(i / 100), y: Math.sin(i / 100) }, VIEW, DT);
  return { time: r.time, kills: r.kills, x: r.player.x, health: r.player.health, monsters: r.monsters.length };
}

describe("whole round", () => {
  it("repeats exactly with the same seed and input", () => {
    expect(play(9, 60)).toEqual(play(9, 60));
  });
  it("produces fights", () => expect(play(3, 60).kills).toBeGreaterThan(5));
  it("keeps a step under 4 ms with the largest swarm", () => {
    const r = createRound(1);
    r.player.health = r.player.maxHealth = 1e9;
    r.player.orbs = 6;
    r.player.shotsPerVolley = 6;
    r.player.shotDelay = 0.2;
    for (let i = 0; i < 170; i++) {
      addMonster(r, "tank", (i % 17) * 20 - 170, Math.floor(i / 17) * 20 - 100).health = 1e9;
    }
    const started = performance.now();
    for (let i = 0; i < 300; i++) step(r, { x: 0, y: 0 }, VIEW, DT);
    expect((performance.now() - started) / 300).toBeLessThan(4);
  });
});
