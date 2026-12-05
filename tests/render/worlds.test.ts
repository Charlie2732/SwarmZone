import { describe, expect, it } from "vitest";
import { PROPS } from "../../src/render/props";
import { THEMES } from "../../src/render/themes";

describe("worlds", () => {
  it("give each of the ten stages its own name and surroundings", () => {
    expect(new Set(THEMES.map((t) => t.name)).size).toBe(10);
    expect(new Set(THEMES.map((t) => t.props.join() + (t.ground ?? ""))).size).toBe(10);
  });
  it("open in space and then land on planets", () => {
    expect(THEMES[0]!.ground).toBeNull();
    expect(THEMES.filter((t) => t.ground).length).toBeGreaterThanOrEqual(8);
  });
  it("only use objects that have been drawn", () => {
    for (const theme of THEMES) for (const prop of theme.props) expect(PROPS[prop].cells.filter(Boolean).length).toBeGreaterThan(20);
  });
  it("keep the ground dark, so that figures stand out", () => {
    for (const { ground } of THEMES) {
      if (!ground) continue;
      const channels = [1, 3, 5].map((i) => parseInt(ground.slice(i, i + 2), 16));
      expect(Math.max(...channels)).toBeLessThan(80);
    }
  });
});
