import { describe, expect, it } from "vitest";
import { createMonster } from "../../src/game/monsters";

describe("monster tiers", () => {
  it.each(["blob", "bat", "tank"] as const)("rise for a %s born at 1:30 and 3:00", (kind) => {
    expect([0, 89, 90, 179, 180, 900].map((t) => createMonster(kind, 0, 0, t).tier)).toEqual([0, 0, 1, 1, 2, 2]);
  });
  it("leave bosses alone", () => {
    expect(createMonster("boss", 0, 0, 900, 5).tier).toBe(0);
  });
});
