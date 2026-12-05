import { describe, expect, it } from "vitest";
import { allowSound, createLimiter, SOUND_NAMES, soundFor } from "../../src/audio/limiter";

describe("sounds", () => {
  it("has eleven basic, six weapon, two boss attack, two heart, two power, one shield, one strength, two stage bomb, three for the third figure and awards, two new weapon, and one victory sound", () => expect(SOUND_NAMES).toHaveLength(33));
  it("maps every event to its own sound", () => {
    const at = { x: 0, y: 0 };
    const names = [
      soundFor({ type: "shot", ...at }), soundFor({ type: "hit", kind: "blob", ...at }),
      soundFor({ type: "kill", kind: "blob", tier: 0, ...at }), soundFor({ type: "crystal", value: 1 }),
      soundFor({ type: "damaged", amount: 1 }), soundFor({ type: "level", level: 2 }),
      soundFor({ type: "upgrade", id: "rate" }), soundFor({ type: "blast", radius: 1, ...at }),
      soundFor({ type: "bossArrived", ...at }), soundFor({ type: "bossDefeated", ...at }),
      soundFor({ type: "gameOver" }), soundFor({ type: "rocket", ...at }),
      soundFor({ type: "explosion", radius: 1, ...at }), soundFor({ type: "laser", toX: 1, toY: 1, width: 1, ...at }),
      soundFor({ type: "lightning", points: [at] }), soundFor({ type: "saw", ...at }), soundFor({ type: "mine", ...at }), soundFor({ type: "victory" }),
      soundFor({ type: "windup" }), soundFor({ type: "volley" }),
      soundFor({ type: "heart" }), soundFor({ type: "healed" }), soundFor({ type: "ice" }), soundFor({ type: "flame" }), soundFor({ type: "shield" }), soundFor({ type: "super" }), soundFor({ type: "bombPlaced" }), soundFor({ type: "detonated" }),
      soundFor({ type: "leech", toX: 0, toY: 0, ...at }), soundFor({ type: "award", id: "first" }), soundFor({ type: "unlocked" }),
      soundFor({ type: "torch", angle: 0, range: 1, spread: 1, ...at }), soundFor({ type: "zap", toX: 0, toY: 0, ...at }),
    ];
    expect(new Set(names)).toEqual(new Set(SOUND_NAMES));
  });
  it("leaves a boss kill to the boss sound", () => {
    expect(soundFor({ type: "kill", kind: "boss", tier: 0, x: 0, y: 0 })).toBeNull();
  });
});

describe("limiter", () => {
  it("refuses a repeat that comes too soon", () => {
    const l = createLimiter();
    expect(allowSound(l, "hit", 0)).toBe(true);
    expect(allowSound(l, "hit", 0.001)).toBe(false);
    expect(allowSound(l, "hit", 1)).toBe(true);
  });
  it("limits simultaneous copies", () => {
    const l = createLimiter();
    let allowed = 0;
    for (let t = 0; t < 0.1; t += 0.001) if (allowSound(l, "kill", t)) allowed++;
    expect(allowed).toBeLessThanOrEqual(4);
  });
  it("never lets frequent sounds block important ones", () => {
    const l = createLimiter();
    for (let t = 0; t <= 1; t += 0.01) for (const n of ["shot", "hit", "kill", "crystal"] as const) allowSound(l, n, t);
    for (const n of ["damaged", "level", "bossArrived", "bossDefeated"] as const) expect(allowSound(l, n, 1)).toBe(true);
  });
});
