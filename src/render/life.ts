/** What gives the world weight: shadows, marks, dust, light on the surroundings and dark edges. */
import type { Monster, Round, View } from "../game/state";
import { SHOT } from "../game/tuning";
import { EFFECT, type Effects } from "./effects";
import { glow } from "./glow";
import { POWER_COLOURS } from "./powers";

type G = CanvasRenderingContext2D;

function oval(g: G, x: number, y: number, rx: number, ry: number, colour: string) {
  g.fillStyle = colour;
  g.beginPath();
  g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), 0, 0, Math.PI * 2);
  g.fill();
}

let shade: HTMLCanvasElement | null = null;

/** Two ovals, the inner darker, give a soft edge without a blur. Drawn once, then stamped. */
function shadow(g: G, x: number, y: number, width: number) {
  if (!shade) {
    shade = document.createElement("canvas");
    shade.width = 64;
    shade.height = 24;
    const p = shade.getContext("2d")!;
    oval(p, 32, 12, 32, 12, "rgba(0,0,0,.24)");
    oval(p, 32, 12, 22, 8, "rgba(0,0,0,.34)");
  }
  g.drawImage(shade, x - width, y - width * 0.375, width * 2, width * 0.75);
}

/** Only so many of each kind throw light; a screen full of shots looks the same and runs far better. */
const LAMPS = 10;

/** Bats fly, so their shadow lies further down and is smaller. */
export function drawShadows(g: G, round: Round): void {
  for (const c of round.crystals.slice(-30)) shadow(g, c.x, c.y + 9, 5);
  for (const m of round.monsters) {
    if (m.kind === "boss") shadow(g, m.x, m.y + 40, 36);
    else if (m.kind === "bat") shadow(g, m.x, m.y + 24, 10);
    else shadow(g, m.x, m.y + (m.kind === "tank" ? 19 : 15), m.kind === "tank" ? 18 : 13);
  }
  if (round.bomb) shadow(g, round.bomb.x, round.bomb.y + 11, 11);
  const tall = round.hero === "vex";
  shadow(g, round.player.x, round.player.y + (tall ? 26 : 20), tall ? 20 : 15);
}

const stains = new Map<string, HTMLCanvasElement>();

/** A puddle with drops around it, drawn once per colour. */
function stain(colour: string): HTMLCanvasElement {
  let picture = stains.get(colour);
  if (picture) return picture;
  picture = document.createElement("canvas");
  picture.width = 64;
  picture.height = 32;
  const p = picture.getContext("2d")!;
  oval(p, 32, 16, 20, 10, colour);
  for (const [x, y, r] of [[56, 19, 5], [12, 25, 4], [10, 8, 3], [47, 5, 4]] as const) oval(p, x, y, r, r * 0.65, colour);
  stains.set(colour, picture);
  return picture;
}

export function drawSplats(g: G, effects: Effects): void {
  for (const s of effects.splats) {
    const w = s.radius * 3.2;
    g.globalAlpha = 0.42 * Math.min(1, s.life / (EFFECT.splatTime / 2));
    // mirrored by chance, so that marks differ
    const flip = s.turn > 3;
    g.drawImage(stain(s.colour), 0, 0, 64, 32, s.x - w / 2, s.y - w / 4, w, flip ? w / 2 : w * 0.42);
  }
  g.globalAlpha = 1;
}

export function drawPuffs(g: G, effects: Effects, planet: boolean): void {
  for (const p of effects.puffs) {
    const left = p.life / EFFECT.puffTime;
    g.globalAlpha = 0.4 * left;
    oval(g, p.x, p.y, 3 + (1 - left) * 8, 2 + (1 - left) * 5, planet ? "#c9bfae" : "#9fd8ff");
  }
  g.globalAlpha = 1;
}

/** Light thrown on the surroundings, laid under the monsters. */
export function drawLights(g: G, round: Round, effects: Effects, hero: string): void {
  const { player } = round;
  glow(g, player.x, player.y + 8, 125, hero, 0.2);
  for (const s of round.shots.slice(-LAMPS)) glow(g, s.x, s.y, 46, "#ff9a2c", 0.3);
  for (const r of round.rockets) glow(g, r.x, r.y, 72, "#ff7a2c", 0.4);
  for (const b of round.blades) glow(g, b.x, b.y, 56, "#35f0d2", 0.3);
  for (const b of round.bolts.slice(-LAMPS)) glow(g, b.x, b.y, 54, POWER_COLOURS[b.kind], 0.35);
  for (const h of round.hostiles.slice(-LAMPS)) glow(g, h.x, h.y, 42, "#ff2f45", 0.25);
  for (const f of round.fires.slice(-LAMPS)) glow(g, f.x, f.y, 58, "#ff5a1f", 0.22 * Math.min(1, f.life));
  for (const beam of effects.beams.slice(-4)) {
    const left = beam.life / EFFECT.beamTime;
    const colour = beam.colour === "pink" ? "#ff6fd0" : "#52a8ff";
    beam.points.forEach((p, i) => {
      const from = beam.points[i - 1];
      if (!from) return glow(g, p.x, p.y, 70, colour, left * 0.4);
      for (let k = 1; k <= 3; k++) glow(g, from.x + ((p.x - from.x) * k) / 3, from.y + ((p.y - from.y) * k) / 3, 60, colour, left * 0.3);
    });
  }
  for (const ring of effects.rings.slice(-6)) {
    const left = ring.life / EFFECT.ringTime;
    const at = ring.colour ? ring : player;
    glow(g, at.x, at.y, ring.radius * 2.6, ring.colour ? "#ffa23c" : "#a674ff", left * 0.75);
  }
}

/** A flash where a shot has just left the figure. */
export function drawMuzzle(g: G, round: Round): void {
  for (const s of round.shots.slice(-LAMPS)) {
    if (s.timeLeft < SHOT.life - 0.07) continue;
    glow(g, s.x, s.y, 26, "#fff0b0", 0.9);
  }
}

export function drawChunks(g: G, effects: Effects): void {
  for (const c of effects.chunks) {
    // pieces tumble by growing thin and wide, which costs far less than turning them
    const wide = c.size * (0.45 + 0.55 * Math.abs(Math.cos(c.angle)));
    const tall = c.size * (0.45 + 0.55 * Math.abs(Math.sin(c.angle)));
    g.globalAlpha = Math.min(1, (c.life / EFFECT.chunkTime) * 1.8);
    g.fillStyle = "#14081f";
    g.fillRect(c.x - wide / 2 - 1, c.y - tall / 2 - 1, wide + 2, tall + 2);
    g.fillStyle = c.colour;
    g.fillRect(c.x - wide / 2, c.y - tall / 2, wide, tall);
  }
  g.globalAlpha = 1;
}

/** How a monster holds its body just now: squashing as it moves and leaning toward its prey. */
export function posture(m: Monster, time: number, towardX: number) {
  if (m.frozen > 0) return { wide: 1, tall: 1, lean: 0, lift: 0 };
  const beat = Math.sin(time * (m.kind === "boss" ? 3.5 : m.kind === "tank" ? 6 : 9) + m.maxHealth * 7 + m.x * 0.04);
  const give = m.kind === "bat" ? 0.04 : m.kind === "boss" ? 0.045 : 0.1;
  const side = Math.max(-1, Math.min(1, towardX / 60));
  return { wide: 1 + beat * give, tall: 1 - beat * give, lean: side * (m.kind === "bat" ? 0.22 : 0.09), lift: m.kind === "bat" ? beat * 4 : Math.max(0, -beat) * 3 };
}

let edges: { key: string; picture: HTMLCanvasElement } | null = null;

/** Darker corners draw the eye to the middle and make the lights stand out. */
export function drawVignette(g: G, view: View): void {
  const key = `${view.width}x${view.height}`;
  if (edges?.key !== key) {
    const picture = document.createElement("canvas");
    picture.width = Math.ceil(view.width / 4);
    picture.height = Math.ceil(view.height / 4);
    const p = picture.getContext("2d")!;
    const x = picture.width / 2;
    const y = picture.height / 2;
    const gradient = p.createRadialGradient(x, y, Math.min(x, y) * 0.7, x, y, Math.hypot(x, y));
    gradient.addColorStop(0, "rgba(3,1,10,0)");
    gradient.addColorStop(1, "rgba(3,1,10,.62)");
    p.fillStyle = gradient;
    p.fillRect(0, 0, picture.width, picture.height);
    edges = { key, picture };
  }
  g.save();
  g.imageSmoothingEnabled = true;
  g.drawImage(edges.picture, 0, 0, view.width, view.height);
  g.restore();
}
