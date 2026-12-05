import { describe, expect, it } from "vitest";
import { applyEvents, createEffects, shakeOffset, updateEffects } from "../../src/render/effects";

const half = () => 0.5;
const at = { x: 0, y: 0 };

describe("effects", () => {
  it("bursts on a kill, much more for a boss", () => {
    const small = createEffects(), big = createEffects();
    applyEvents(small, [{ type: "kill", kind: "blob", tier: 0, ...at }], half);
    applyEvents(big, [{ type: "kill", kind: "boss", tier: 0, ...at }, { type: "bossDefeated", ...at }], half);
    expect(small.particles.length).toBeGreaterThan(0);
    expect(big.particles.length).toBeGreaterThan(small.particles.length * 5);
  });
  it("limits particles to 220", () => {
    const fx = createEffects();
    for (let i = 0; i < 100; i++) applyEvents(fx, [{ type: "kill", kind: "blob", tier: 0, ...at }], half);
    applyEvents(fx, [{ type: "bossDefeated", ...at }], half);
    expect(fx.particles.length).toBeLessThanOrEqual(220);
  });
  it("shows damage with an edge glow and a short shake that ends", () => {
    const fx = createEffects();
    applyEvents(fx, [{ type: "damaged", amount: 1 }], half);
    expect(fx.glow).toBeGreaterThan(0);
    expect(fx.shakeTime).toBeGreaterThan(0);
    updateEffects(fx, 1);
    expect([fx.glow, fx.shakeTime]).toEqual([0, 0]);
    expect(shakeOffset(fx, half)).toEqual({ x: 0, y: 0 });
  });
  it("does not shake without pause while damage continues", () => {
    const fx = createEffects();
    let shaking = 0;
    for (let i = 0; i < 60; i++) {
      applyEvents(fx, [{ type: "damaged", amount: 1 }], half);
      updateEffects(fx, 1 / 60);
      if (fx.shakeTime > 0) shaking++;
    }
    expect(shaking).toBeLessThan(30);
  });
  it("shakes harder and longer for a defeated boss", () => {
    const hurt = createEffects(), boss = createEffects();
    applyEvents(hurt, [{ type: "damaged", amount: 1 }], half);
    applyEvents(boss, [{ type: "bossDefeated", ...at }], half);
    expect(boss.shakeStrength).toBeGreaterThan(hurt.shakeStrength);
    expect(boss.shakeTime).toBeGreaterThan(hurt.shakeTime);
  });
  it("shows laser and lightning as short lines, and explosions as rings", () => {
    const fx = createEffects();
    applyEvents(fx, [
      { type: "laser", toX: 100, toY: 0, width: 6, ...at },
      { type: "lightning", points: [at, { x: 5, y: 5 }] },
      { type: "explosion", radius: 50, ...at },
    ], half);
    expect(fx.beams).toHaveLength(2);
    expect(fx.rings).toHaveLength(1);
    updateEffects(fx, 1);
    expect([fx.beams.length, fx.rings.length]).toEqual([0, 0]);
  });
  it("announces a new stage for a while", () => {
    const fx = createEffects();
    applyEvents(fx, [{ type: "stage", stage: 3 }], half);
    expect(fx.stage).toBe(3);
    expect(fx.stageBanner).toBeGreaterThan(0);
    updateEffects(fx, 5);
    expect(fx.stageBanner).toBe(0);
  });
  it("shows a ring for a shock wave and a warning for a boss, then removes them", () => {
    const fx = createEffects();
    applyEvents(fx, [{ type: "blast", radius: 84, ...at }, { type: "bossArrived", ...at }], half);
    expect(fx.rings).toHaveLength(1);
    expect(fx.bossWarning).toBeGreaterThan(0);
    updateEffects(fx, 5);
    expect([fx.rings.length, fx.bossWarning, fx.particles.length]).toEqual([0, 0, 0]);
  });
});
