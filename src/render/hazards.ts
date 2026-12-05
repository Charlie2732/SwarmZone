/** What the bosses do: warnings, enemy shots and fire. Hostile things are ringed in dark red. */
import { nextAttack } from "../game/bossAttacks";
import type { Round } from "../game/state";
import { ATTACKS } from "../game/tuning";
import { glow } from "./glow";

type G = CanvasRenderingContext2D;

const DANGER = "#ff2f45";
const EDGE = "#2a0410";
const BODY = { ring: "#ff9a2f", spit: "#b6e03a", frost: "#cfeeff" };

function disc(g: G, x: number, y: number, r: number, colour: string) {
  g.fillStyle = colour;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}

export function drawFires(g: G, round: Round, time: number): void {
  for (const f of round.fires) {
    const fade = Math.min(1, f.life);
    const flicker = Math.sin(time * 14 + f.x * 0.3 + f.y * 0.1);
    g.globalAlpha = fade;
    glow(g, f.x, f.y, ATTACKS.fire.radius * 1.7, "#ff5a1f", 0.55);
    disc(g, f.x, f.y, ATTACKS.fire.radius * 0.8, "rgba(150,30,8,.75)");
    for (const [dx, tall] of [[-7, 12], [1, 17], [8, 10]] as const) {
      g.fillStyle = dx === 1 ? "#ffcf3a" : "#ff7a1f";
      g.beginPath();
      g.moveTo(f.x + dx - 5, f.y + 5);
      g.lineTo(f.x + dx + flicker * 2, f.y + 5 - tall - flicker * dx * 0.4);
      g.lineTo(f.x + dx + 5, f.y + 5);
      g.fill();
    }
    g.globalAlpha = 1;
  }
}

/** Drawn under the monsters: where an attack is about to land. */
export function drawWarnings(g: G, round: Round, time: number): void {
  for (const m of round.monsters) {
    if (m.attack?.phase !== "warn") continue;
    const name = nextAttack(round.stage, m);
    const pulse = 0.6 + 0.4 * Math.sin(time * 18);
    glow(g, m.x, m.y, 80, DANGER, 0.5 * pulse);
    g.strokeStyle = DANGER;
    g.lineWidth = 2;
    if (name === "slam") {
      const grown = 1 - m.attack.timer / ATTACKS.slam.warning;
      g.globalAlpha = 0.22;
      disc(g, m.x, m.y, ATTACKS.slam.radius * Math.max(0, grown), DANGER);
      g.globalAlpha = 1;
      g.beginPath();
      g.arc(m.x, m.y, ATTACKS.slam.radius, 0, Math.PI * 2);
      g.stroke();
    } else if (name === "charge") {
      const length = ATTACKS.charge.speed * ATTACKS.charge.time;
      g.globalAlpha = 0.25;
      g.lineWidth = m.radius * 1.6;
      g.beginPath();
      g.moveTo(m.x, m.y);
      g.lineTo(m.x + m.attack.aim.x * length, m.y + m.attack.aim.y * length);
      g.stroke();
      g.globalAlpha = 1;
    }
  }
}

/** Drawn over the monsters: the warning mark and the shots in flight. */
export function drawHostiles(g: G, round: Round): void {
  for (const m of round.monsters) {
    if (m.attack?.phase !== "warn") continue;
    g.fillStyle = EDGE;
    g.fillRect(m.x - 6, m.y - 84, 12, 28);
    g.fillStyle = "#ffe14d";
    g.fillRect(m.x - 3, m.y - 81, 6, 14);
    g.fillRect(m.x - 3, m.y - 64, 6, 6);
  }
  for (const h of round.hostiles) {
    glow(g, h.x, h.y, 17, DANGER, 0.8);
    if (h.kind === "frost") {
      g.save();
      g.translate(h.x, h.y);
      g.rotate(Math.atan2(h.vy, h.vx));
      g.beginPath();
      g.moveTo(11, 0);
      g.lineTo(-3, -6);
      g.lineTo(-10, 0);
      g.lineTo(-3, 6);
      g.closePath();
      g.fillStyle = BODY.frost;
      g.fill();
      g.strokeStyle = EDGE;
      g.lineWidth = 2;
      g.stroke();
      g.restore();
    } else {
      disc(g, h.x, h.y, 7.5, EDGE);
      disc(g, h.x, h.y, 5.5, BODY[h.kind]);
      disc(g, h.x - 1.5, h.y - 1.5, 2, "#fff6d8");
    }
  }
}
