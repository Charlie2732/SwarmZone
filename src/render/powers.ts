/** The weapons taken from bosses. The player's shots are never ringed in the dark red of hostile ones. */
import type { PowerId } from "../game/powers";
import type { Round } from "../game/state";
import { glow } from "./glow";

type G = CanvasRenderingContext2D;

export const POWER_COLOURS: Record<PowerId, string> = { ice: "#bfeeff", slam: "#c9a0ff", fire: "#ffb03a" };

function polygon(g: G, x: number, y: number, points: readonly (readonly [number, number])[]) {
  g.beginPath();
  points.forEach(([dx, dy], i) => (i ? g.lineTo(x + dx, y + dy) : g.moveTo(x + dx, y + dy)));
  g.closePath();
}

function disc(g: G, x: number, y: number, r: number, colour: string) {
  g.fillStyle = colour;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}

function iceShard(g: G) {
  polygon(g, 0, 0, [[13, 0], [-3, -6], [-12, 0], [-3, 6]]);
  g.fillStyle = "#e6fbff";
  g.fill();
  g.strokeStyle = "#2a7fc0";
  g.lineWidth = 2;
  g.stroke();
}

/** A flame tongue, standing on its base at (x, y). */
function tongue(g: G, x: number, y: number, half: number, tall: number, lean: number) {
  for (const [part, colour] of [[1, "#ff5a14"], [0.65, "#ffb020"], [0.32, "#fff2a8"]] as const) {
    g.fillStyle = colour;
    g.beginPath();
    g.moveTo(x - half * part, y);
    g.quadraticCurveTo(x - half * part, y - tall * part * 0.5, x + lean * part, y - tall * part);
    g.quadraticCurveTo(x + half * part, y - tall * part * 0.5, x + half * part, y);
    g.quadraticCurveTo(x, y + half * part, x - half * part, y);
    g.fill();
  }
}

/** Heading along +x, the flame trailing behind. */
function fireball(g: G, time: number) {
  g.save();
  g.rotate(-Math.PI / 2);
  tongue(g, 0, 0, 8, 22 + Math.sin(time * 30) * 3, 0);
  g.restore();
  disc(g, 2, 0, 6, "#ffb020");
  disc(g, 3, 0, 3.5, "#fffbe0");
}

export function drawBolts(g: G, round: Round, time: number): void {
  for (const bolt of round.bolts) {
    const ice = bolt.kind === "ice";
    glow(g, bolt.x, bolt.y, ice ? 20 : 26, ice ? "#7fdcff" : "#ff8a1f", 0.8);
    g.save();
    g.translate(bolt.x, bolt.y);
    g.rotate(Math.atan2(bolt.vy, bolt.vx));
    if (ice) iceShard(g);
    else fireball(g, time + bolt.x);
    g.restore();
  }
}

const ICE_BLOCK = [[-18, -12], [-4, -21], [16, -16], [21, 6], [8, 19], [-15, 16], [-21, 2]] as const;

/** Ice around the frozen, flames on the burning and a cry when a boss's weakness is hit. */
export function drawAfflictions(g: G, round: Round, time: number): void {
  for (const m of round.monsters) {
    const s = m.radius / 15;
    if (m.frozen > 0) {
      glow(g, m.x, m.y, m.radius * 2.6, "#7fdcff", 0.45);
      polygon(g, m.x, m.y, ICE_BLOCK.map(([x, y]) => [x * s, y * s] as const));
      g.fillStyle = "rgba(170,230,255,.42)";
      g.fill();
      g.strokeStyle = "#e6fbff";
      g.lineWidth = 2;
      g.stroke();
    }
    if (m.burning > 0) {
      glow(g, m.x, m.y, m.radius * 2.8, "#ff7a14", 0.6);
      [-0.7, 0, 0.7].forEach((dx, i) => {
        const flicker = Math.sin(time * 17 + i * 2.1 + m.x * 0.1);
        tongue(g, m.x + dx * m.radius, m.y + m.radius * (i === 1 ? 0.1 : 0.6), 4 * s + 1, (13 + flicker * 4) * Math.sqrt(s), flicker * 3);
      });
    }
    if (m.weakFlash > 0) {
      g.font = "bold 18px Consolas, monospace";
      g.textAlign = "center";
      g.lineWidth = 4;
      g.strokeStyle = "#2a0410";
      g.strokeText("SVAG!", m.x, m.y - m.radius - 22);
      g.fillStyle = "#ffe14d";
      g.fillText("SVAG!", m.x, m.y - m.radius - 22);
    }
  }
}

/** A small picture of a power, about 24 units across. */
export function powerIcon(g: G, id: PowerId, x: number, y: number): void {
  g.save();
  g.translate(x, y);
  if (id === "ice") {
    g.rotate(-Math.PI / 4);
    iceShard(g);
  } else if (id === "fire") {
    tongue(g, 0, 6, 9, 20, 2);
  } else {
    g.strokeStyle = POWER_COLOURS.slam;
    for (const [r, width] of [[11, 3], [6, 2]] as const) {
      g.lineWidth = width;
      g.beginPath();
      g.arc(0, 0, r, 0, Math.PI * 2);
      g.stroke();
    }
    disc(g, 0, 0, 2.5, "#fdf8e8");
  }
  g.restore();
}
