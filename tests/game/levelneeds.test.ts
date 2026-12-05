import { describe, expect, it } from "vitest";
import { createRound, nextCrystalsNeeded } from "../../src/game/state";

describe("crystals needed", () => {
  it("rises gently from five", () => {
    const needs = [createRound(1).crystalsNeeded];
    while (needs.length < 15) needs.push(nextCrystalsNeeded(needs[needs.length - 1]!));
    expect([1, 5, 10, 15].map((level) => needs[level - 1])).toEqual([5, 22, 54, 104]);
  });
});
