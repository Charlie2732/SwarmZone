/** The bomb of a stage, lying and going off. */
import type { Round, View } from "../game/state";
import { ART } from "./art";
import { glow } from "./glow";
import { image } from "./sprites";
import { frameAt } from "./themes";

type G = CanvasRenderingContext2D;

let pictures: HTMLCanvasElement[] | null = null;

/** The bomb in warm light, breathing so that it is noticed. size is the width of one of its pixels. */
export function bombIcon(g: G, x: number, y: number, size: number, time: number): void {
  pictures ??= ART.bomb.map(image);
  const picture = pictures[frameAt(time, 2, 9)]!;
  const swell = size * (1 + 0.06 * Math.max(0, Math.sin(time * 6)));
  const w = picture.width * swell;
  const h = picture.height * swell;
  // the body, not the fuse, sits on the spot
  const left = x - 11.5 * swell;
  const top = y - 17 * swell;
  glow(g, x, y, size * 22, "#ff5a3c", 0.55);
  g.drawImage(picture, left, top, w, h);
  glow(g, left + 21.5 * swell, top + 4 * swell, size * 8, "#ffc24a", 0.95);
}

export function drawStageBomb(g: G, round: Round, time: number): void {
  if (round.bomb) bombIcon(g, round.bomb.x, round.bomb.y, 1, time);
}

/** The screen whitens for an instant. */
export function drawFlash(g: G, view: View, left: number): void {
  if (left <= 0.6) return;
  g.fillStyle = `rgba(255,244,214,${(left - 0.6) * 2})`;
  g.fillRect(0, 0, view.width, view.height);
}
