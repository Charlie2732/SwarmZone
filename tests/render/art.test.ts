import { describe, expect, it } from "vitest";
import { ART } from "../../src/render/art";
import { blank, ellipse, outline, ramp, silhouette, type Grid } from "../../src/render/pixelart";
import { frameAt, THEMES, themeFor } from "../../src/render/themes";

const filled = (g: Grid) => g.cells.filter(Boolean).length;
const tones = ["#100000", "#200000", "#300000", "#400000"] as const;

describe("pixel art", () => {
  it("shades an ellipse from light at the upper left to dark at the lower right", () => {
    const g = blank(20, 20);
    ellipse(g, 10, 10, 8, 8, tones);
    expect(g.cells[6 * 20 + 6]! > g.cells[14 * 20 + 14]!).toBe(true);
    expect(g.cells[0]).toBeNull();
  });
  it("outlines the filled shape without covering it", () => {
    const g = blank(5, 5);
    g.cells[12] = "#fff";
    outline(g, "#000");
    expect([g.cells[12], g.cells[7], g.cells[11], g.cells[6]]).toEqual(["#fff", "#000", "#000", null]);
  });
  it("makes a one-colour silhouette", () => {
    const g = blank(3, 1);
    g.cells[0] = "#111";
    g.cells[2] = "#222";
    expect(silhouette(g, "#eee").cells).toEqual(["#eee", null, "#eee"]);
  });
  it("builds four tones around a colour, darkest first", () => {
    const [dark, shade, base, light] = ramp("#808080");
    expect(base).toBe("#808080");
    expect(dark < shade && shade < base && base < light).toBe(true);
  });
});

describe("figures", () => {
  const all: [string, Grid[]][] = [
    ["astronaut", ART.astronaut], ["nova", ART.nova], ["bomb", ART.bomb], ["gold astronaut", ART.goldAstronaut], ["teal nova", ART.tealNova],
    ...(["blob", "tank", "bat"] as const).flatMap((kind) => ART[kind].map((frames, i): [string, Grid[]] => [`${kind} tier ${i}`, frames])),
    ...ART.bosses.map((frames, i): [string, Grid[]] => [`boss ${i + 1}`, frames]),
  ];
  it("include a boss for each of the ten stages, in different colours", () => {
    expect(ART.bosses).toHaveLength(10);
    expect(new Set(ART.bosses.map((f) => f[0]!.cells.join())).size).toBe(10);
  });
  it("draw each ordinary monster in three colours with the same shape", () => {
    for (const kind of ["blob", "tank", "bat"] as const) {
      const tiers = ART[kind].map((frames) => frames[0]!);
      expect(tiers).toHaveLength(3);
      expect(new Set(tiers.map((g) => g.cells.join())).size).toBe(3);
      expect(new Set(tiers.map((g) => g.cells.map((c) => (c ? 1 : 0)).join())).size).toBe(1);
    }
  });
  it.each(all)("%s has animation frames of equal size that differ", (_, frames) => {
    expect(frames.length).toBeGreaterThanOrEqual(2);
    for (const f of frames) {
      expect([f.w, f.h]).toEqual([frames[0]!.w, frames[0]!.h]);
      expect(filled(f)).toBeGreaterThan(60);
    }
    expect(frames[0]!.cells).not.toEqual(frames[1]!.cells);
  });
  it.each(all)("%s fits inside its grid with room for the outline", (_, frames) => {
    for (const f of frames) {
      for (let x = 0; x < f.w; x++) for (const y of [0, f.h - 1]) expect([null, "#0d0b1e"]).toContain(f.cells[y * f.w + x]);
    }
  });
});

describe("stage colours and animation", () => {
  it("give each stage its own space", () => {
    expect(THEMES).toHaveLength(10);
    expect(new Set(THEMES.map((t) => t.sky + t.nebula.join())).size).toBe(10);
    expect(themeFor(1)).toBe(THEMES[0]);
    expect(themeFor(10)).toBe(THEMES[9]);
    expect(themeFor(99)).toBe(THEMES[9]);
  });
  it("steps through frames over time", () => {
    expect([0, 0.3, 0.6].map((t) => frameAt(t, 2, 4))).toEqual([0, 1, 0]);
    expect(frameAt(0, 2, 4, 1.2)).toBe(1);
  });
});
