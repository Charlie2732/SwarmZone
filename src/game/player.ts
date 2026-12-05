import type { Player, Vector } from "./state";

export function movePlayer(player: Player, move: Vector, dt: number): void {
  const length = Math.hypot(move.x, move.y);
  const scale = length > 1 ? 1 / length : 1;
  player.x += move.x * scale * player.speed * dt;
  player.y += move.y * scale * player.speed * dt;
  if (move.x) player.facing = move.x < 0 ? -1 : 1;
}
