import type { Vector, View } from "../game/state";
import { blank, ellipse, mix, outline, ramp, rect, type Grid } from "./pixelart";
import { PROPS, type PropName } from "./props";
import { image } from "./sprites";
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
  return image(grid);
}

/** A planet's surface seen from above, joining up at the edges. */
function surface(theme: Theme): HTMLCanvasElement {
  const tile = canvas(TILE, TILE);
  const g = tile.getContext("2d")!;
  const base = theme.ground!;
  g.fillStyle = base;
  g.fillRect(0, 0, TILE, TILE);
  const around = (draw: (dx: number, dy: number) => void) => {
    for (const dx of [-TILE, 0, TILE]) for (const dy of [-TILE, 0, TILE]) draw(dx, dy);
  };
  // broad patches of lighter and darker ground
  for (let i = 0; i < 26; i++) {
    const x = hash(i, 21) * TILE;
    const y = hash(i, 22) * TILE;
    const r = 30 + hash(i, 23) * 80;
    const colour = i % 2 ? mix(base, theme.nebula[i % 3]!, 0.55) : mix(base, "#000000", 0.45);
    around((dx, dy) => {
      const gradient = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
      gradient.addColorStop(0, `${colour}b0`);
      gradient.addColorStop(1, `${colour}00`);
      g.fillStyle = gradient;
      g.fillRect(x + dx - r, y + dy - r, r * 2, r * 2);
    });
  }
  // grit
  for (let i = 0; i < 900; i++) {
    g.fillStyle = mix(base, i % 3 ? "#000000" : theme.star, i % 3 ? 0.35 : 0.16);
    const size = i % 11 ? 2 : 4;
    g.fillRect(Math.floor((hash(i, 31) * TILE) / 2) * 2, Math.floor((hash(i, 32) * TILE) / 2) * 2, size, 2);
  }
  if (theme.lines?.kind === "grid") {
    g.fillStyle = theme.lines.colour;
    for (let at = 0; at < TILE; at += 64) {
      g.globalAlpha = 0.45;
      g.fillRect(at, 0, 2, TILE);
      g.fillRect(0, at, TILE, 2);
      g.globalAlpha = 0.12;
      g.fillRect(at - 3, 0, 8, TILE);
      g.fillRect(0, at - 3, TILE, 8);
    }
    g.globalAlpha = 1;
  } else if (theme.lines) {
    // jagged cracks that wander from a starting point
    for (let i = 0; i < 14; i++) {
      let x = hash(i, 41) * TILE;
      let y = hash(i, 42) * TILE;
      let heading = hash(i, 43) * Math.PI * 2;
      const path: [number, number][] = [[x, y]];
      for (let k = 0; k < 7; k++) {
        heading += (hash(i, k + 44) - 0.5) * 1.8;
        x += Math.cos(heading) * 16;
        y += Math.sin(heading) * 16;
        path.push([x, y]);
      }
      around((dx, dy) => {
        for (const [width, alpha] of [[7, 0.12], [2, 0.6]] as const) {
          g.globalAlpha = alpha;
          g.strokeStyle = theme.lines!.colour;
          g.lineWidth = width;
          g.beginPath();
          path.forEach(([px, py], k) => (k ? g.lineTo(px + dx, py + dy) : g.moveTo(px + dx, py + dy)));
          g.stroke();
        }
      });
    }
    g.globalAlpha = 1;
  }
  return tile;
}

export function createBackground() {
  const nebulas = new Map<Theme, HTMLCanvasElement>();
  const planets = new Map<Theme, HTMLCanvasElement[]>();

  function clouds(theme: Theme) {
    let tile = nebulas.get(theme);
    if (!tile) nebulas.set(theme, (tile = theme.ground ? surface(theme) : nebula(theme)));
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

  const objects = new Map<PropName, HTMLCanvasElement>();

  function object(name: PropName) {
    let picture = objects.get(name);
    if (!picture) objects.set(name, (picture = image(PROPS[name])));
    return picture;
  }

  /** Scatters the objects of a world. On a planet they lie still; in space they drift further away. */
  function scatter(g: G, view: View, camera: Vector, theme: Theme, depth: number, cell: number, share: number, size: number, alpha: number) {
    if (!theme.props.length) return;
    layer(view, camera, depth, cell, (i, j, x, y) => {
      const seed = i * 13 + cell;
      if (hash(seed, j) > share) return;
      const name = theme.props[Math.floor(hash(j + 7, seed) * theme.props.length)]!;
      const picture = object(name);
      g.globalAlpha = alpha;
      g.drawImage(picture, Math.round(x + hash(seed, j + 1) * (cell - 50)), Math.round(y + hash(j + 2, seed) * (cell - 50)), picture.width * size, picture.height * size);
      g.globalAlpha = 1;
    });
  }

  return function background(g: G, view: View, camera: Vector, theme: Theme, time: number) {
    g.imageSmoothingEnabled = true;
    const tile = clouds(theme);
    const depth = theme.ground ? 1 : 0.12;
    layer(view, camera, depth, TILE, (_i, _j, x, y) => g.drawImage(tile, Math.floor(x), Math.floor(y), TILE + 1, TILE + 1));
    if (theme.ground) {
      g.imageSmoothingEnabled = false;
      scatter(g, view, camera, theme, 1, 130, 0.6, 2, 0.85);
      return;
    }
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
    scatter(g, view, camera, theme, 0.35, 90, 0.65, 1, 0.5);
    scatter(g, view, camera, theme, 0.7, 150, 0.65, 2, 0.75);
  };
}
