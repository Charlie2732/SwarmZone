/** Soft coloured light, drawn once per colour and then reused; far cheaper than shadow blur. */
const cache = new Map<string, HTMLCanvasElement>();

function lamp(colour: string): HTMLCanvasElement {
  let canvas = cache.get(colour);
  if (canvas) return canvas;
  canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const g = canvas.getContext("2d")!;
  const gradient = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, `${colour}ff`);
  gradient.addColorStop(0.35, `${colour}80`);
  gradient.addColorStop(1, `${colour}00`);
  g.fillStyle = gradient;
  g.fillRect(0, 0, 64, 64);
  cache.set(colour, canvas);
  return canvas;
}

/** Adds light of a six-digit hex colour around a point. */
export function glow(g: CanvasRenderingContext2D, x: number, y: number, radius: number, colour: string, strength = 0.6): void {
  g.save();
  g.globalCompositeOperation = "lighter";
  g.globalAlpha *= strength;
  g.imageSmoothingEnabled = true;
  g.drawImage(lamp(colour), x - radius, y - radius, radius * 2, radius * 2);
  g.restore();
}
