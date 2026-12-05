import { describe, expect, it } from "vitest";
import { createRng, random } from "../../src/game/random";

describe("random", () => {
  it("repeats the same sequence for the same seed", () => {
    const a = createRng(42), b = createRng(42);
    expect([random(a), random(a), random(a)]).toEqual([random(b), random(b), random(b)]);
  });
  it("differs between seeds", () => {
    expect(random(createRng(1))).not.toBe(random(createRng(2)));
  });
  it("stays in [0, 1)", () => {
    const rng = createRng(7);
    for (let i = 0; i < 1000; i++) {
      const v = random(rng);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });
});
