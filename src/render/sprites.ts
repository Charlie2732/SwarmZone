export const COLOURS = {
  ink: "#0d0b1e",
  night: "#171433",
  deep: "#25204d",
  violet: "#6a4cc0",
  coral: "#ee6a5f",
  gold: "#f4c64e",
  cream: "#f6efd9",
  teal: "#3fc7b4",
  green: "#7bcb5a",
  blue: "#4a8fe0",
  pink: "#e377b8",
  stone: "#8b87a8",
};

const C = COLOURS;

function sprite(rows: string[], palette: Record<string, string>): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = rows[0]!.length;
  canvas.height = rows.length;
  const g = canvas.getContext("2d")!;
  rows.forEach((row, y) => {
    [...row].forEach((letter, x) => {
      const colour = palette[letter];
      if (!colour) return;
      g.fillStyle = colour;
      g.fillRect(x, y, 1, 1);
    });
  });
  return canvas;
}

/** A monster and its all-light version, shown for an instant when it is hit. */
function monster(rows: string[], palette: Record<string, string>) {
  const light = Object.fromEntries(Object.keys(palette).map((key) => [key, C.cream]));
  return { normal: sprite(rows, palette), hit: sprite(rows, light) };
}

const BOSS = ["...kkkkkk...", "..kmmmmmmk..", ".kmmmmmmmmk.", "kmyymmmmyymk", "kmykmmmmkymk", "kmmmmmmmmmmk", "kmmkwkwkwmmk", "kmmkkkkkkmmk", ".kmmmmmmmmk.", ".kmk.kk.kmk.", ".kk..kk..kk."];

/** Body colour of the boss of each stage. */
const BOSS_BODIES = [C.coral, C.violet, C.teal, C.gold, C.pink, C.blue, C.green, C.stone, "#c22f45", "#8d2fb8"];

const BLOB = ["..kkkk..", ".kmmmmk.", "kmwmmwmk", "kmkmmkmk", "kmmmmmmk", "kmmkkmmk", ".kmmmmk.", ".k.kk.k."];

export function createSprites() {
  return {
    astronaut: sprite(
      ["...wwww...", "..wwwwww..", "..wbbbbw..", "..wbbcbw..", "..wwwwww..", ".gwwoowwg.", ".wwwwwwww.", "..wwwwww..", "..ww..ww..", "..gg..gg.."],
      { w: C.cream, b: C.blue, c: C.teal, o: C.gold, g: C.stone },
    ),
    blob: monster(BLOB, { k: C.ink, m: C.green, w: C.cream }),
    tank: monster(BLOB, { k: C.ink, m: C.violet, w: C.cream }),
    bat: monster(
      ["k........k", "kk..kk..kk", "kmkkmmkkmk", "kmmymmymmk", ".kmmmmmmk.", "..k.kk.k.."],
      { k: C.ink, m: C.pink, y: C.gold },
    ),
    bosses: BOSS_BODIES.map((body) => monster(BOSS, { k: C.ink, m: body, y: body === C.gold ? C.coral : C.gold, w: C.cream })),
  };
}

export type Sprites = ReturnType<typeof createSprites>;
