import { describe, expect, it } from "vitest";
import { pixels, textWidth } from "../../src/render/pixelfont";

describe("studio pixel font", () => {
  it.each(["DUTCH GAME", "STUDIOS", "presents", "© 2026 DUTCH GAME STUDIOS"])("can write %s", (value) => {
    expect(pixels(value).length).toBeGreaterThan(0);
  });
  it("is 5 wide per letter with 1 between", () => {
    expect(textWidth("GAME")).toBe(23);
    expect(Math.max(...pixels("GAME").map(([x]) => x))).toBe(22);
  });
  it("refuses a letter it has no drawing of", () => {
    expect(() => pixels("Q")).toThrow();
  });
});
