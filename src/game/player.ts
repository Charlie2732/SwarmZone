import type { Player, Vector } from "./state";
import { ATTACKS } from "./tuning";

export function movePlayer(player: Player, move: Vector, dt: number, pace = 1): void {
  const length = Math.hypot(move.x, move.y);
  const chill = player.slowed > 0 ? ATTACKS.frost.slowTo : 1;
  player.slowed = Math.max(0, player.slowed - dt);
  const scale = (length > 1 ? 1 / length : 1) * chill;
  player.x += move.x * scale * player.speed * pace * dt;
  player.y += move.y * scale * player.speed * pace * dt;
  if (length > 0) player.aim = { x: move.x / length, y: move.y / length };
  if (move.x) player.facing = move.x < 0 ? -1 : 1;
}
