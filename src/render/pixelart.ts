/** Pixel figures built in code. A grid is plain data; sprites.ts turns it into an image. */
export interface Grid {
  w: number;
  h: number;
  cells: (string | null)[];
}

/** Four tones: darkest, shade, base, light. */
export type Ramp = readonly [string, string, string, string];

export const blank = (w: number, h: number): Grid => ({ w, h, cells: Array<string | null>(w * h).fill(null) });

export function set(g: Grid, x: number, y: number, colour: string | null): void {
  if (x >= 0 && y >= 0 && x < g.w && y < g.h) g.cells[y * g.w + x] = colour;
}

export function rect(g: Grid, x: number, y: number, w: number, h: number, colour: string): void {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(g, x + i, y + j, colour);
}

export function dots(g: Grid, colour: string, ...points: [number, number][]): void {
  for (const [x, y] of points) set(g, x, y, colour);
}

/** A filled ellipse lit from the upper left. cx and cy may fall between pixels. */
export function ellipse(g: Grid, cx: number, cy: number, rx: number, ry: number, tones: Ramp): void {
  for (let y = 0; y < g.h; y++) {
    for (let x = 0; x < g.w; x++) {
      const nx = (x + 0.5 - cx) / rx;
      const ny = (y + 0.5 - cy) / ry;
      const squared = nx * nx + ny * ny;
      if (squared > 1) continue;
      const light = -nx * 0.5 - ny * 0.7 + Math.sqrt(1 - squared) * 0.5;
      set(g, x, y, tones[light > 0.78 ? 3 : light > 0.28 ? 2 : light > -0.18 ? 1 : 0]);
    }
  }
}

/** Surrounds everything filled with a one pixel line. */
export function outline(g: Grid, colour: string): void {
  const before = [...g.cells];
  const filled = (x: number, y: number) => x >= 0 && y >= 0 && x < g.w && y < g.h && before[y * g.w + x] !== null;
  for (let y = 0; y < g.h; y++) {
    for (let x = 0; x < g.w; x++) {
      if (!filled(x, y) && (filled(x - 1, y) || filled(x + 1, y) || filled(x, y - 1) || filled(x, y + 1))) set(g, x, y, colour);
    }
  }
}

export const silhouette = (g: Grid, colour: string): Grid => ({ w: g.w, h: g.h, cells: g.cells.map((c) => (c === null ? null : colour)) });

export function mix(a: string, b: string, amount: number): string {
  const channel = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  return `#${[0, 1, 2]
    .map((i) => Math.round(channel(a, i) * (1 - amount) + channel(b, i) * amount).toString(16).padStart(2, "0"))
    .join("")}`;
}

export const ramp = (base: string): Ramp => [mix(base, "#12062a", 0.55), mix(base, "#2a0f52", 0.28), base, mix(base, "#ffffff", 0.42)];
