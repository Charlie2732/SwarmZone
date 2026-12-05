import { describe, expect, it } from "vitest";
import { testStage } from "../../src/storage/testmode";

describe("test shortcuts", () => {
  it("start at a chosen stage only on the development server", () => {
    expect(testStage("?bana=4", true)).toBe(4);
    expect(testStage("?bana=4", false)).toBeNull();
    for (const bad of ["", "?bana=0", "?bana=11", "?bana=2.5", "?bana=abc"]) expect(testStage(bad, true)).toBeNull();
  });
});
