/** Small pictures for the weapon menu, drawn in a 32 by 32 square around the origin. */
import type { WeaponId } from "../game/arms";

type G = CanvasRenderingContext2D;

const LIGHT = "#fdf8e8";

function shape(g: G, colour: string, ...points: [number, number][]) {
  g.fillStyle = colour;
  g.beginPath();
  points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.fill();
}

function disc(g: G, x: number, y: number, r: number, colour: string) {
  g.fillStyle = colour;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}

function line(g: G, colour: string, width: number, ...points: [number, number][]) {
  g.strokeStyle = colour;
  g.lineWidth = width;
  g.lineCap = "round";
  g.lineJoin = "round";
  g.beginPath();
  points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
}

const ICONS: Record<WeaponId, (g: G, colour: string) => void> = {
  shot(g, colour) {
    // three shots fanning out
    for (const [x, y] of [[-1, -11], [10, -10], [11, 1]] as const) {
      line(g, colour, 2.5, [-11 + (x + 11) * 0.35, 11 + (y - 11) * 0.35], [x, y]);
      disc(g, x, y, 4.5, colour);
      disc(g, x, y, 2, LIGHT);
    }
    disc(g, -10, 10, 3, colour);
  },
  rocket(g, colour) {
    g.rotate(-Math.PI / 4);
    shape(g, "#ffd24a", [-9, -4], [-17, 0], [-9, 4]);
    shape(g, colour, [-9, -10], [-1, -5], [-9, -3]);
    shape(g, colour, [-9, 10], [-1, 5], [-9, 3]);
    shape(g, LIGHT, [-9, -5], [7, -5], [7, 5], [-9, 5]);
    shape(g, colour, [7, -5], [15, 0], [7, 5]);
    disc(g, 0, 0, 2.6, "#52a8ff");
  },
  laser(g, colour) {
    line(g, colour, 9, [-12, 12], [13, -13]);
    line(g, LIGHT, 3, [-12, 12], [13, -13]);
    disc(g, -11, 11, 6, colour);
    disc(g, -11, 11, 2.5, LIGHT);
  },
  lightning(g, colour) {
    shape(g, colour, [3, -16], [-11, 3], [-2, 3], [-5, 16], [12, -5], [2, -5], [9, -16]);
    line(g, LIGHT, 2, [3, -10], [-3, -1], [4, -1], [0, 8]);
  },
  saw(g, colour) {
    for (let i = 0; i < 8; i++) {
      g.rotate(Math.PI / 4);
      shape(g, colour, [6, -7], [16, -1], [7, 6]);
    }
    disc(g, 0, 0, 10, colour);
    disc(g, 0, 0, 5, LIGHT);
    disc(g, 0, 0, 2, "#140a30");
  },
  mine(g, colour) {
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      line(g, colour, 3, [Math.cos(a) * 8, Math.sin(a) * 8], [Math.cos(a) * 14, Math.sin(a) * 14]);
    }
    disc(g, 0, 0, 10, colour);
    disc(g, 0, 0, 7, "#140a30");
    disc(g, 0, 0, 3.5, "#ff6b63");
  },
};

export function weaponIcon(g: G, id: WeaponId, x: number, y: number, colour: string): void {
  g.save();
  g.translate(x, y);
  ICONS[id](g, colour);
  g.restore();
}

export function lockIcon(g: G, x: number, y: number, colour: string): void {
  g.save();
  g.translate(x, y);
  g.strokeStyle = colour;
  g.lineWidth = 3;
  g.beginPath();
  g.arc(0, -4, 6, Math.PI, Math.PI * 2);
  g.moveTo(-6, -4);
  g.lineTo(-6, 1);
  g.moveTo(6, -4);
  g.lineTo(6, 1);
  g.stroke();
  g.fillStyle = colour;
  g.fillRect(-9, 0, 18, 13);
  g.fillStyle = "#140a30";
  g.fillRect(-1.5, 4, 3, 5);
  g.restore();
}
