/** Objects lying about in the worlds. Decoration only: flatter and duller than pickups and monsters. */
import { blank, dots, ellipse, mix, outline, ramp, rect, set, type Grid, type Ramp } from "./pixelart";

const EDGE = "#07040f";

function make(w: number, h: number, paint: (g: Grid) => void, edged = true): Grid {
  const g = blank(w, h);
  paint(g);
  if (edged) outline(g, EDGE);
  return g;
}

/** A pointed shard, widest at the bottom. */
function spike(g: Grid, x: number, bottom: number, height: number, half: number, tones: Ramp): void {
  for (let i = 0; i < height; i++) {
    const width = Math.round((half * i) / height);
    const y = bottom - height + 1 + i;
    rect(g, x - width, y, width + 1, 1, tones[3]);
    rect(g, x + 1, y, width, 1, tones[1]);
  }
}

function stone(g: Grid, cx: number, cy: number, rx: number, ry: number, colour: string): void {
  const tones = ramp(colour);
  ellipse(g, cx, cy, rx, ry, tones);
  ellipse(g, cx + rx * 0.5, cy + ry * 0.2, rx * 0.55, ry * 0.6, tones);
  dots(g, tones[0], [Math.round(cx - 2), Math.round(cy)], [Math.round(cx - 1), Math.round(cy)], [Math.round(cx + 2), Math.round(cy + 2)]);
}

function leaf(g: Grid, x: number, y: number, dx: number, length: number, colour: string, tip: string): void {
  for (let i = 0; i < length; i++) {
    const px = x + Math.round(dx * i);
    const py = y - i + Math.floor((i * i) / (length + 3));
    rect(g, px, py, 2, 1, i > length - 3 ? tip : colour);
  }
}

export const PROPS = {
  asteroid: make(24, 22, (g) => {
    stone(g, 11, 11, 9, 8, "#7a6152");
    ellipse(g, 7, 8, 2.5, 2, ramp("#4f3d36"));
    ellipse(g, 13, 14, 2, 1.6, ramp("#4f3d36"));
  }),
  boulder: make(18, 13, (g) => stone(g, 8, 7, 6, 4.5, "#68606e")),
  icespike: make(18, 22, (g) => {
    const ice = ramp("#6fb4d8");
    spike(g, 8, 19, 18, 4, ice);
    spike(g, 3, 20, 9, 2, ice);
    spike(g, 13, 20, 12, 3, ice);
  }),
  snowdrift: make(24, 10, (g) => {
    const snow = ramp("#8fb4cc");
    ellipse(g, 9, 8, 8, 5, snow);
    ellipse(g, 17, 8.5, 5.5, 3.5, snow);
    for (let x = 0; x < 24; x++) set(g, x, 9, null);
  }),
  cactus: make(18, 24, (g) => {
    const skin = ramp("#5c7a3c");
    rect(g, 7, 4, 4, 18, skin[2]);
    rect(g, 9, 4, 2, 18, skin[1]);
    rect(g, 2, 9, 3, 6, skin[2]);
    rect(g, 4, 13, 3, 3, skin[1]);
    rect(g, 13, 6, 3, 8, skin[1]);
    rect(g, 11, 12, 3, 3, skin[1]);
    dots(g, "#c46a8a", [8, 3], [9, 3], [3, 8], [14, 5]);
    dots(g, skin[3], [7, 7], [7, 12], [7, 17], [2, 11]);
  }),
  bones: make(22, 14, (g) => {
    const bone = "#a8997f";
    ellipse(g, 6, 6, 4.5, 4, ramp(bone));
    dots(g, EDGE, [4, 6], [5, 6], [7, 6], [8, 6], [6, 8]);
    for (const x of [11, 14, 17]) {
      rect(g, x, 5, 1, 6, bone);
      dots(g, bone, [x + 1, 4]);
    }
    rect(g, 10, 11, 10, 1, mix(bone, EDGE, 0.3));
  }),
  fern: make(24, 18, (g) => {
    for (const [dx, length] of [[-1, 10], [-0.5, 13], [0, 15], [0.5, 12], [1, 9]] as const) leaf(g, 11, 16, dx, length, "#2f7a45", "#57a85c");
  }),
  blossom: make(18, 18, (g) => {
    rect(g, 8, 9, 2, 8, "#2f7a45");
    leaf(g, 8, 16, -0.8, 7, "#2f7a45", "#57a85c");
    leaf(g, 9, 16, 0.8, 6, "#2f7a45", "#57a85c");
    const petal = ramp("#b0568f");
    for (const [x, y] of [[9, 4], [6, 7], [12, 7], [9, 10]] as const) ellipse(g, x, y, 3, 2.5, petal);
    ellipse(g, 9, 7, 2, 2, ramp("#c9a24a"));
  }),
  crater: make(30, 18, (g) => {
    ellipse(g, 15, 9, 13, 7.5, ramp("#5a5868"));
    ellipse(g, 15, 9.5, 10, 5.5, ramp("#25232f"));
    ellipse(g, 15, 11, 8, 3.5, ramp("#33313f"));
  }, false),
  mushroom: make(20, 22, (g) => {
    rect(g, 8, 11, 4, 10, "#8f83a8");
    rect(g, 10, 11, 2, 10, "#6c6188");
    ellipse(g, 10, 8, 8, 6, ramp("#7a48b0"));
    for (let x = 0; x < 20; x++) for (let y = 12; y < 15; y++) if (x < 8 || x > 11) set(g, x, y, null);
    rect(g, 3, 11, 14, 1, "#4ac0b0");
    dots(g, "#7ae8d4", [6, 5], [7, 5], [13, 7], [10, 3], [4, 9]);
    rect(g, 3, 17, 2, 4, "#6c6188");
    ellipse(g, 4, 17, 3, 2, ramp("#7a48b0"));
  }),
  lavapool: make(32, 16, (g) => {
    ellipse(g, 16, 8, 15, 7, ramp("#3a1a14"));
    ellipse(g, 15, 8, 11.5, 4.8, ramp("#a8320f"));
    ellipse(g, 13, 8, 7, 2.6, ramp("#d8661a"));
    dots(g, "#f0a83a", [10, 7], [11, 7], [18, 9], [21, 7]);
  }, false),
  vent: make(18, 18, (g) => {
    const rock = ramp("#4a2c28");
    for (let i = 0; i < 9; i++) {
      rect(g, 6 - Math.floor(i / 2), 8 + i, 7 + Math.floor(i / 2) * 2, 1, rock[2]);
      rect(g, 10, 8 + i, 3 + Math.floor(i / 2), 1, rock[1]);
    }
    rect(g, 6, 7, 7, 2, "#d8661a");
    dots(g, "#f0a83a", [8, 7], [9, 4], [11, 2]);
    dots(g, "#d8661a", [10, 5], [7, 3]);
  }),
  tower: make(16, 28, (g) => {
    rect(g, 3, 6, 10, 21, "#2a1c58");
    rect(g, 9, 6, 4, 21, "#1e1342");
    rect(g, 4, 4, 8, 2, "#4a348c");
    rect(g, 7, 1, 1, 3, "#4a348c");
    dots(g, "#e0508f", [7, 1]);
    for (let y = 8; y < 25; y += 4) {
      rect(g, 5, y, 2, 2, y % 8 ? "#2fa8b8" : "#b8489a");
      rect(g, 10, y, 2, 2, y % 8 ? "#6a3a9a" : "#2a7a8a");
    }
  }),
  hatch: make(22, 12, (g) => {
    rect(g, 1, 1, 20, 10, "#241650");
    rect(g, 2, 2, 18, 8, "#31206a");
    for (let x = 4; x < 19; x += 3) rect(g, x, 3, 1, 6, "#150c34");
    dots(g, "#2fa8b8", [2, 2], [19, 2], [2, 9], [19, 9]);
  }),
  pods: make(22, 18, (g) => {
    const shell = ramp("#7a3a52");
    ellipse(g, 7, 11, 4.5, 6, shell);
    ellipse(g, 15, 12, 4, 5, shell);
    ellipse(g, 11, 14, 3.5, 3.5, shell);
    dots(g, "#c8903a", [6, 9], [7, 8], [15, 11], [11, 14]);
    rect(g, 2, 16, 18, 1, shell[0]);
  }),
  tentacle: make(16, 24, (g) => {
    const flesh = ramp("#6a2a62");
    for (let i = 0; i < 21; i++) {
      const x = 7 + Math.round(Math.sin(i / 3.2) * 3);
      const width = 2 + Math.floor(i / 6);
      rect(g, x - Math.floor(width / 2), 2 + i, width, 1, flesh[2]);
      if (i % 3 === 0) set(g, x, 2 + i, "#b86a90");
    }
  }),
} satisfies Record<string, Grid>;

export type PropName = keyof typeof PROPS;
