import { blank, dots, ellipse, mix, outline, ramp, rect, set, type Grid } from "./pixelart";

export const INK = "#0d0b1e";
const WHITE = "#fdf8e8";
const YELLOW = "#ffcf3a";
const RED = "#f0404c";
const SUIT = ramp("#e6e2f2");
const GEAR = ramp("#7f7aa8");
const VISOR = ramp("#2f8ff0");

/** What differs between the two figures. */
const PINK_SUIT = ramp("#ff86c8");
const HAIR = ramp("#8a3fd0");
/** The colours earned at level three. */
const GOLD_SUIT = ramp("#ffc42e");
const TEAL_SUIT = ramp("#2fd8c0");

function astronaut(frame: number, girl = false, earned = false): Grid {
  const suit = earned ? (girl ? TEAL_SUIT : GOLD_SUIT) : girl ? PINK_SUIT : SUIT;
  const trim = girl ? "#fdf8e8" : "#ff5fa8";
  const g = blank(18, 21);
  const stride = frame ? 1 : 0;
  // backpack behind
  rect(g, girl ? 4 : 2, 10, girl ? 2 : 3, girl ? 5 : 6, GEAR[1]);
  rect(g, girl ? 4 : 2, 10, girl ? 2 : 3, 1, GEAR[3]);
  // legs and boots
  const leg = girl ? 2 : 3;
  const left = girl ? 7 : 6;
  rect(g, left - stride, 16, leg, 2 + (frame ? 0 : 1), suit[1]);
  rect(g, 10 + stride, 16, leg, 2 + (frame ? 1 : 0), suit[2]);
  rect(g, left - stride, 18 + (frame ? 0 : 1), leg, 1, trim);
  rect(g, 10 + stride, 18 + (frame ? 1 : 0), leg, 1, trim);
  // body and head
  ellipse(g, 9.5, 13.5, girl ? 3 : 4.8, 4, suit);
  // a ponytail swinging behind the helmet
  if (girl) ellipse(g, 3.8, 9.5 + stride, 2.2, 3.8, HAIR);
  ellipse(g, 9.5, 6.5, girl ? 5.6 : 6.2, girl ? 5.4 : 5.8, suit);
  ellipse(g, 11, 6.5, 4.4, 3.6, VISOR);
  dots(g, "#aef6ff", [9, 5], [10, 4], [11, 4]);
  dots(g, "#ff77c8", [13, 8], [12, 9]);
  // arm, chest panel and aerial
  rect(g, girl ? 11 : 12, 12 + stride, 3, girl ? 1 : 2, suit[2]);
  if (girl) dots(g, trim, [14, 12 + stride]);
  else dots(g, trim, [15, 12 + stride], [15, 13 + stride]);
  rect(g, 8, 12, girl ? 3 : 4, girl ? 2 : 3, GEAR[0]);
  dots(g, "#4dffe0", [9, 13]);
  dots(g, "#ffd24a", [10, 13]);
  if (girl) {
    // a bow on top, and lashes on the visor
    dots(g, "#ffd24a", [4, 1], [5, 2], [6, 2], [7, 2], [8, 1], [4, 2], [8, 2]);
    dots(g, "#fff4a8", [6, 1]);
    dots(g, INK, [13, 4], [14, 3], [15, 4]);
  } else {
    dots(g, GEAR[2], [5, 2], [4, 1]);
  }
  outline(g, INK);
  return g;
}

function eye(g: Grid, x: number, y: number, size: number, iris: string): void {
  rect(g, x, y, size, size, WHITE);
  rect(g, x + size - 2, y + 1, 2, size - 1, iris);
  dots(g, INK, [x + size - 1, y + size - 1]);
}

function blob(colour: string, frame: number): Grid {
  const g = blank(17, 16);
  const body = ramp(colour);
  const squash = frame ? 1 : 0;
  ellipse(g, 8.5, 8.5 + squash * 0.5, 6.5 + squash * 0.8, 6 - squash * 0.6, body);
  // feelers
  dots(g, body[2], [5, 2 + squash], [4, 1 + squash], [11, 2 + squash], [12, 1 + squash]);
  eye(g, 5, 6 + squash, 3, "#1b1140");
  eye(g, 10, 6 + squash, 3, "#1b1140");
  rect(g, 7, 11 + squash, 4, 1, INK);
  dots(g, WHITE, [8, 11 + squash]);
  // drops of slime
  dots(g, body[1], [4 - squash, 14], [12 + squash, 14]);
  outline(g, INK);
  return g;
}

function tank(colour: string, frame: number): Grid {
  const g = blank(21, 20);
  const body = ramp(colour);
  // yellow eyes would vanish on a yellow body
  const glare = colour === YELLOW ? WHITE : "#ffe14d";
  const plate = ramp("#6d6896");
  const lift = frame ? 1 : 0;
  rect(g, 4, 16, 4, 3 - lift, body[0]);
  rect(g, 13, 16, 4, 2 + lift, body[0]);
  ellipse(g, 10.5, 11, 8.5, 7, body);
  ellipse(g, 10.5, 6.5, 7, 3.5, plate);
  // horns
  dots(g, WHITE, [3, 4], [2, 3], [2, 2], [17, 4], [18, 3], [18, 2]);
  rect(g, 10, 3, 1, 4, plate[3]);
  // angry eyes
  rect(g, 6, 10, 3, 2, glare);
  rect(g, 12, 10, 3, 2, glare);
  dots(g, INK, [6, 9], [7, 9], [8, 10], [14, 9], [13, 9], [12, 10], [8, 11], [12, 11]);
  rect(g, 7, 14, 7, 2, INK);
  dots(g, WHITE, [8, 14], [12, 14], [10, 15]);
  outline(g, INK);
  return g;
}

function bat(colour: string, frame: number): Grid {
  const g = blank(23, 15);
  const body = ramp(colour);
  const wing = ramp(mix(colour, "#3a0a45", 0.3));
  const glare = colour === YELLOW ? WHITE : "#ffe14d";
  // wings raised or lowered
  for (let i = 0; i < 8; i++) {
    const top = frame ? 5 + Math.floor(i / 3) : 5 - Math.floor(i / 2);
    const height = frame ? 5 - Math.floor(i / 3) : 4 - (i % 3 === 2 ? 1 : 0);
    rect(g, 8 - i, top, 1, height, i % 3 === 0 ? wing[3] : wing[2]);
    rect(g, 14 + i, top, 1, height, i % 3 === 0 ? wing[2] : wing[1]);
  }
  ellipse(g, 11.5, 7.5, 4.5, 4.8, body);
  dots(g, body[2], [8, 3], [8, 2], [14, 3], [14, 2]);
  rect(g, 9, 6, 2, 2, glare);
  rect(g, 12, 6, 2, 2, glare);
  dots(g, INK, [10, 7], [12, 7]);
  dots(g, WHITE, [10, 10], [12, 10]);
  outline(g, INK);
  return g;
}

/** The bomb of a stage: polished iron with a red band, a brass cap and a burning fuse. */
function bomb(frame: number): Grid {
  const g = blank(26, 28);
  const iron = ramp("#4d4a78");
  const band = ramp("#e8384f");
  const brass = ramp("#e0a838");
  ellipse(g, 11.5, 17, 10, 10, iron);
  // the band follows the round of the body
  for (let y = 17; y < 22; y++) {
    for (let x = 0; x < g.w; x++) {
      const tone = iron.indexOf(g.cells[y * g.w + x] ?? "");
      const row = y - Math.round(((x - 11.5) / 10) ** 2 * -2);
      if (tone >= 0 && row >= 18 && row <= 20) set(g, x, y, band[tone]!);
    }
  }
  // shine
  rect(g, 6, 11, 3, 2, "#cfd0f5");
  rect(g, 5, 13, 2, 3, "#cfd0f5");
  dots(g, WHITE, [6, 11], [7, 11], [6, 12]);
  // cap
  rect(g, 13, 6, 6, 4, brass[2]);
  rect(g, 17, 6, 2, 4, brass[1]);
  rect(g, 12, 9, 7, 2, brass[1]);
  rect(g, 13, 6, 3, 1, brass[3]);
  // fuse bending up to the flame
  dots(g, "#c8a070", [16, 5], [16, 4], [17, 3], [18, 3], [19, 4], [20, 4]);
  // flame, flickering between two shapes
  const hot = "#ffd24a";
  if (frame) {
    dots(g, hot, [21, 1], [19, 2], [23, 3], [22, 6], [24, 5]);
    dots(g, "#ff6a2f", [22, 2], [20, 3], [23, 5]);
    rect(g, 21, 3, 2, 3, WHITE);
  } else {
    dots(g, hot, [21, 2], [21, 1], [24, 4], [23, 4], [21, 7], [21, 6]);
    dots(g, "#ff6a2f", [23, 2], [23, 6], [19, 6]);
    rect(g, 20, 3, 3, 3, WHITE);
    dots(g, hot, [20, 3], [22, 5]);
  }
  outline(g, INK);
  return g;
}

/** Body colour of the boss of each stage. */
export const BOSS_COLOURS = ["#f0605a", "#8a5cf0", "#2fd3c0", "#f2b630", "#ee62b8", "#3f8cf5", "#6fd04f", "#9a96bd", "#d2304c", "#9b2fd0"];

function boss(colour: string, frame: number): Grid {
  const g = blank(29, 27);
  const body = ramp(colour);
  const sway = frame ? 1 : 0;
  // tentacles
  for (const [x, phase] of [[6, 0], [11, 1], [16, 0], [21, 1]] as const) {
    const bend = (phase + sway) % 2 ? 1 : -1;
    rect(g, x, 20, 3, 3, body[1]);
    rect(g, x + bend, 23, 2, 2, body[0]);
    dots(g, body[0], [x + bend * 2, 25]);
  }
  ellipse(g, 14.5, 13, 12, 10, body);
  // horns and crown spikes
  for (let i = 0; i < 5; i++) {
    rect(g, 3 + Math.floor(i / 2), 1 + i, 2, 1, WHITE);
    rect(g, 24 - Math.floor(i / 2), 1 + i, 2, 1, WHITE);
  }
  dots(g, body[3], [10, 2], [14, 1], [14, 2], [18, 2]);
  // four eyes
  eye(g, 7, 8, 4, "#e8204a");
  eye(g, 18, 8, 4, "#e8204a");
  eye(g, 12, 5, 2, "#e8204a");
  eye(g, 15, 5, 2, "#e8204a");
  dots(g, INK, [6, 7], [7, 7], [8, 7], [9, 8], [10, 8], [18, 8], [19, 8], [20, 7], [21, 7], [22, 7]);
  // jaws, opening and closing
  rect(g, 8, 15, 13, 3 + sway * 2, INK);
  for (let x = 9; x < 20; x += 3) {
    rect(g, x, 15, 2, 1, WHITE);
    dots(g, WHITE, [x + 1, 17 + sway * 2]);
  }
  rect(g, 12, 17 + sway, 5, 1, "#ff5470");
  outline(g, INK);
  return g;
}

/** The third figure: a tall green warrior from far away. frame moves arms and eyes. */
function vex(frame: number, own: string): Grid {
  const W = 46;
  const H = 56;
  const mid = 23;
  const skin = ramp(own);
  const orange = ramp("#ff9c2a");
  const claw = ramp("#ffcc3a");
  const teal = ramp("#2aa89a");
  const eye = ramp("#f0442a");
  const g = blank(W, H);
  type Points = [number, number][];
  // a filled shape with its own edge, lit from the left
  const poly = (points: Points, tones: readonly string[]) => {
    const layer = blank(W, H);
    const inside = (x: number, y: number) => {
      let within = false;
      for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
        const [xi, yi] = points[i]!;
        const [xj, yj] = points[j]!;
        if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) within = !within;
      }
      return within;
    };
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        if (inside(x + 0.5, y + 0.5)) layer.cells[y * W + x] = tones[!inside(x - 0.9, y - 0.4) ? 3 : !inside(x + 2.2, y + 0.8) ? 1 : 2]!;
      }
    }
    outline(layer, INK);
    layer.cells.forEach((cell, i) => {
      if (cell) g.cells[i] = cell;
    });
  };
  const both = (points: Points, tones: readonly string[]) => {
    poly(points, tones);
    poly(points.map(([x, y]): [number, number] => [2 * mid - x, y]).reverse(), tones);
  };
  const swing = (points: Points): Points => points.map(([x, y]) => [x - frame, y + frame]);
  // thin ringed shins and long feet
  both([[13, 40], [17, 40], [15, 50], [11, 50]], orange);
  for (const y of [42, 45, 48]) {
    for (let x = 9; x < 37; x++) if (orange.includes(g.cells[y * W + x]!)) g.cells[y * W + x] = orange[0]!;
  }
  both([[11, 49], [15, 49], [13, 52], [8, 55], [3, 55], [6, 52]], claw);
  both([[18, 31], [23, 33], [18, 42], [13, 42], [13, 37]], skin);
  // the striped middle
  poly([[15, 22], [31, 22], [28, 34], [23, 37], [18, 34]], ramp("#2a1a20"));
  for (const y of [25, 28, 31]) {
    rect(g, 17, y, 12, 2, orange[2]!);
    rect(g, 26, y, 3, 2, orange[1]!);
  }
  // arms with joints and hooked claws
  both([[8, 19], [13, 20], [10, 29], [6, 28]], skin);
  both(swing([[5, 28], [10, 28], [10, 30], [5, 30]]), orange);
  both(swing([[5, 30], [10, 30], [9, 39], [4, 39]]), skin);
  both(swing([[4, 38], [9, 38], [8, 42], [4, 45], [1, 45], [3, 42]]), claw);
  // great shoulders sweeping up and out
  both([[1, 11], [6, 11], [13, 15], [21, 17], [19, 23], [11, 23], [6, 20], [2, 15]], skin);
  both([[7, 20], [11, 23], [11, 27], [8, 24]], teal);
  // chest plate with a glowing mark
  poly([[15, 16], [31, 16], [30, 23], [25, 24], [23, 29], [21, 24], [16, 23]], skin);
  dots(g, "#6dfff0", [22, 20], [23, 19], [23, 20], [23, 21], [24, 20]);
  poly([[17, 15], [29, 15], [26, 19], [20, 19]], orange);
  // a long head with two crests
  poly([[14, 1], [20, 5], [23, 2], [26, 5], [32, 1], [30, 8], [31, 11], [27, 16], [23, 18], [19, 16], [15, 11], [16, 8]], skin);
  both([[16, 4], [20, 7], [22, 9], [18, 8]], teal);
  both([[16, 10], [21, 12], [21, 14], [18, 14]], eye);
  dots(g, frame ? "#fff4c8" : "#ffd0a0", [17, 11], [18, 11], [29, 11], [28, 11]);
  dots(g, INK, [19, 12], [26, 12], [22, 16], [23, 16], [24, 16]);
  return g;
}

/** Body colour of the ordinary monsters, for each of their three tiers. */
export const MONSTER_COLOURS = { blob: ["#63e06a", YELLOW, RED], tank: ["#8a5cf0", YELLOW, RED], bat: ["#ff6fc4", YELLOW, RED] };

const frames = (make: (frame: number) => Grid): Grid[] => [make(0), make(1)];

/** An ordinary monster: its own colour first, then yellow and red for the tougher ones. */
const tiers = (own: string, make: (colour: string, frame: number) => Grid): Grid[][] => [own, YELLOW, RED].map((colour) => frames((f) => make(colour, f)));

export const ART = {
  astronaut: frames((f) => astronaut(f)),
  bomb: frames(bomb),
  vex: frames((f) => vex(f, "#86c234")),
  earnedVex: frames((f) => vex(f, "#8a5cf0")),
  nova: frames((f) => astronaut(f, true)),
  goldAstronaut: frames((f) => astronaut(f, false, true)),
  tealNova: frames((f) => astronaut(f, true, true)),
  blob: tiers(MONSTER_COLOURS.blob[0]!, blob),
  tank: tiers(MONSTER_COLOURS.tank[0]!, tank),
  bat: tiers(MONSTER_COLOURS.bat[0]!, bat),
  bosses: BOSS_COLOURS.map((colour) => frames((f) => boss(colour, f))),
};
