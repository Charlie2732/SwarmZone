import { describe, expect, it } from "vitest";
import { BOSS_COLOURS, MONSTER_COLOURS } from "../../src/render/art";
import { applyEvents, createEffects, EFFECT, updateEffects } from "../../src/render/effects";

const half = () => 0.5;
const kill = (kind: "blob" | "bat" | "tank" | "boss", tier = 0) => ({ type: "kill" as const, kind, tier, x: 10, y: 20 });

describe("bursting monsters", () => {
  it("leaves pieces and a mark in the monster's own colour", () => {
    const fx = createEffects();
    applyEvents(fx, [kill("bat", 2)], half);
    expect(fx.chunks.length).toBeGreaterThanOrEqual(6);
    expect(new Set(fx.chunks.map((c) => c.colour))).toEqual(new Set([MONSTER_COLOURS.bat[2]]));
    expect(fx.splats).toMatchObject([{ x: 10, colour: MONSTER_COLOURS.bat[2] }]);
  });
  it("lets pieces vanish quickly and marks stay a while", () => {
    const fx = createEffects();
    applyEvents(fx, [kill("blob")], half);
    updateEffects(fx, EFFECT.chunkTime + 0.01);
    expect([fx.chunks.length, fx.splats.length]).toEqual([0, 1]);
    updateEffects(fx, EFFECT.splatTime);
    expect(fx.splats).toHaveLength(0);
  });
  it("bursts a boss bigger, in the colour of its stage", () => {
    const fx = createEffects();
    applyEvents(fx, [{ type: "stage", stage: 4 }, kill("boss"), { type: "bossDefeated", x: 0, y: 0 }], half);
    expect(fx.chunks.length).toBeGreaterThanOrEqual(30);
    expect(fx.chunks.every((c) => c.colour === BOSS_COLOURS[3])).toBe(true);
  });
  it("is limited however many die", () => {
    const fx = createEffects();
    applyEvents(fx, Array.from({ length: 500 }, () => kill("tank")), half);
    expect(fx.chunks.length).toBe(EFFECT.maxChunks);
    expect(fx.splats.length).toBe(EFFECT.maxSplats);
  });
});

describe("dust", () => {
  it("is left behind a runner, not a figure standing still", () => {
    const fx = createEffects();
    for (let i = 0; i < 30; i++) updateEffects(fx, 0.016, { x: 0, y: 0 });
    expect(fx.puffs).toHaveLength(0);
    for (let i = 1; i <= 30; i++) updateEffects(fx, 0.016, { x: i * 2, y: 0 });
    expect(fx.puffs.length).toBeGreaterThan(1);
    expect(fx.puffs.length).toBeLessThanOrEqual(EFFECT.maxPuffs);
    updateEffects(fx, 1, { x: 60, y: 0 });
    expect(fx.puffs).toHaveLength(0);
  });
  it("is not drawn across a jump to a new place", () => {
    const fx = createEffects();
    updateEffects(fx, 0.016, { x: 0, y: 0 });
    updateEffects(fx, 0.016, { x: 900, y: 0 });
    expect(fx.puffs).toHaveLength(0);
  });
});
