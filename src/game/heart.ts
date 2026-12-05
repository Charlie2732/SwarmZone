import type { GameEvent } from "./events";
import { random } from "./random";
import type { Round } from "./state";
import { HEART } from "./tuning";

/** One heart per stage: it turns up near the player and waits to be needed. */
export function updateHeart(round: Round, events: GameEvent[]): void {
  const { player } = round;
  if (round.time >= round.heartAt) {
    const angle = random(round.rng) * Math.PI * 2;
    round.heart = { x: player.x + Math.cos(angle) * HEART.distance, y: player.y + Math.sin(angle) * HEART.distance };
    round.heartAt = Infinity;
    events.push({ type: "heart" });
  }
  const { heart } = round;
  if (!heart || player.health >= player.maxHealth || Math.hypot(player.x - heart.x, player.y - heart.y) > HEART.reach) return;
  player.health = Math.min(player.maxHealth, player.health + player.maxHealth * HEART.heals);
  round.heart = null;
  events.push({ type: "healed" });
}
