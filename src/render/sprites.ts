import { ART } from "./art";
import { silhouette, type Grid } from "./pixelart";

export const COLOURS = {
  ink: "#0d0b1e",
  night: "#171433",
  deep: "#25204d",
  violet: "#a674ff",
  coral: "#ff6b63",
  gold: "#ffd24a",
  cream: "#fdf8e8",
  teal: "#35f0d2",
  green: "#7df06a",
  blue: "#52a8ff",
  pink: "#ff6fd0",
  stone: "#a19cc4",
};

export function image(grid: Grid): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = grid.w;
  canvas.height = grid.h;
  const g = canvas.getContext("2d")!;
  grid.cells.forEach((colour, i) => {
    if (!colour) return;
    g.fillStyle = colour;
    g.fillRect(i % grid.w, Math.floor(i / grid.w), 1, 1);
  });
  return canvas;
}

/** Animation frames, and their all-light versions shown for an instant after a hit. */
const figure = (frames: Grid[]) => ({
  normal: frames.map(image),
  hit: frames.map((f) => image(silhouette(f, COLOURS.cream))),
});

export function createSprites() {
  return {
    heroes: { astro: ART.astronaut.map(image), nova: ART.nova.map(image), vex: ART.vex.map(image) },
    veterans: { astro: ART.goldAstronaut.map(image), nova: ART.tealNova.map(image), vex: ART.earnedVex.map(image) },
    vexShadow: image(silhouette(ART.vex[0]!, "#0a0716")),
    blob: ART.blob.map(figure),
    tank: ART.tank.map(figure),
    bat: ART.bat.map(figure),
    bosses: ART.bosses.map(figure),
  };
}

export type Sprites = ReturnType<typeof createSprites>;
