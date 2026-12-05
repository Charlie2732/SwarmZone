import type { Vector, View } from "../game/state";
import { blank, ellipse, mix, outline, ramp, rect, type Grid } from "./pixelart";
import type { Theme } from "./themes";

type G = CanvasRenderingContext2D;

const TILE = 512;

/** A repeatable number in [0, 1) per cell. */
function hash(a: number, b: number) {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
}

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

/** Clouds that join up at the edges. */
function nebula(theme: Theme): HTMLCanvasElement {
  const tile = canvas(TILE, TILE);
  const g = tile.getContext("2d")!;
  g.fillStyle = theme.sky;
  g.fillRect(0, 0, TILE, TILE);
  g.globalCompositeOperation = "lighter";
  for (let i = 0; i < 16; i++) {
    const x = hash(i, 1) * TILE;
    const y = hash(i, 2) * TILE;
    const r = 50 + hash(i, 3) * 120;
    const colour = theme.nebula[i % 3]!;
    for (const dx of [-TILE, 0, TILE]) {
      for (const dy of [-TILE, 0, TILE]) {
        const gradient = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
        gradient.addColorStop(0, `${colour}3a`);
        gradient.addColorStop(1, `${colour}00`);
        g.fillStyle = gradient;
        g.fillRect(x + dx - r, y + dy - r, r * 2, r * 2);
      }
    }
  }
  return tile;
}

function planet(colour: string, ringed: boolean): HTMLCanvasElement {
  const grid: Grid = blank(48, 48);
  const tones = ramp(colour);
  ellipse(grid, 24, 24, 14, 14, tones);
  // bands and craters
  for (const y of [19, 27, 31]) {
    for (let x = 0; x < 48; x++) if (grid.cells[y * 48 + x]) grid.cells[y * 48 + x] = mix(grid.cells[y * 48 + x]!, "#000000", 0.18);
  }
  if (ringed) {
    for (let x = 3; x < 45; x++) {
      const y = Math.round(24 + (x - 24) * 0.28);
      if (x < 12 || x > 36 || y > 24) rect(grid, x, y, 1, 2, tones[3]);
    }
  }
  outline(grid, "#05030f");
  const image = canvas(48, 48);
  const g = image.getContext("2d")!;
  grid.cells.forEach((c, i) => {
    if (!c) return;
    g.fillStyle = c;
    g.fillRect(i % 48, Math.floor(i / 48), 1, 1);
  });
  return image;
}

export function createBackground() {
  const nebulas = new Map<Theme, HTMLCanvasElement>();
  const planets = new Map<Theme, HTMLCanvasElement[]>();

  function clouds(theme: Theme) {
    let tile = nebulas.get(theme);
    if (!tile) nebulas.set(theme, (tile = nebula(theme)));
    return tile;
  }

  function worlds(theme: Theme) {
    let list = planets.get(theme);
    if (!list) planets.set(theme, (list = theme.nebula.map((c, i) => planet(c, i === 1))));
    return list;
  }

  /** Calls draw for every cell of a layer that moves at the given share of the camera. */
  function layer(view: View, camera: Vector, depth: number, cell: number, draw: (i: number, j: number, x: number, y: number) => void) {
    const ox = view.width / 2 - camera.x * depth;
    const oy = view.height / 2 - camera.y * depth;
    for (let i = Math.floor(-ox / cell) - 1; i <= Math.floor((view.width - ox) / cell) + 1; i++) {
      for (let j = Math.floor(-oy / cell) - 1; j <= Math.floor((view.height - oy) / cell) + 1; j++) {
        draw(i, j, i * cell + ox, j * cell + oy);
      }
    }
  }

  return function background(g: G, view: View, camera: Vector, theme: Theme, time: number) {
    g.imageSmoothingEnabled = true;
    const tile = clouds(theme);
    layer(view, camera, 0.12, TILE, (_i, _j, x, y) => g.drawImage(tile, Math.floor(x), Math.floor(y), TILE + 1, TILE + 1));
    // far, middle and near stars
    for (const [depth, cell, size, alpha] of [[0.25, 60, 1, 0.45], [0.55, 90, 1.5, 0.7], [1, 130, 2.5, 0.9]] as const) {
      layer(view, camera, depth, cell, (i, j, x, y) => {
        for (let k = 0; k < 2; k++) {
          const seed = i * 7 + k + cell;
          const sx = x + hash(seed, j) * cell;
          const sy = y + hash(j + k, seed) * cell;
          const twinkle = 0.75 + 0.25 * Math.sin(time * 2 + hash(seed, j + 3) * 20);
          g.globalAlpha = alpha * twinkle;
          g.fillStyle = k ? theme.star : theme.nebula[(i + j + 300) % 3]!;
          g.fillRect(sx, sy, size, size);
          if (size > 2 && k && hash(seed, j + 8) < 0.2) {
            g.fillRect(sx - 3, sy + 0.75, 8.5, 1);
            g.fillRect(sx + 0.75, sy - 3, 1, 8.5);
          }
        }
      });
    }
    g.globalAlpha = 1;
    g.imageSmoothingEnabled = false;
    layer(view, camera, 0.4, 460, (i, j, x, y) => {
      if (hash(i + 5, j + 11) > 0.3) return;
      const image = worlds(theme)[Math.floor(hash(j, i + 2) * 3)]!;
      const size = 48 * (1 + Math.floor(hash(i, j + 4) * 3));
      g.globalAlpha = 0.55;
      g.drawImage(image, x + hash(i, j) * 300, y + hash(j, i) * 300, size, size);
      g.globalAlpha = 1;
    });
  };
}
