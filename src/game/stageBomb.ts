/** One bomb per stage: it waits near the player and goes off when run into. */
import type { GameEvent } from "./events";
import { random } from "./random";
import type { Round } from "./state";
import { STAGE_BOMB } from "./tuning";
import { damageMonster } from "./weapons";

export function detonate(round: Round, events: GameEvent[]): void {
  const { player } = round;
  events.push({ type: "detonated" }, { type: "explosion", x: player.x, y: player.y, radius: STAGE_BOMB.radius });
  const before = round.kills;
  for (const m of round.monsters) {
    if (m.health <= 0 || Math.hypot(m.x - player.x, m.y - player.y) > STAGE_BOMB.radius) continue;
    damageMonster(round, m, m.kind === "boss" ? m.maxHealth * STAGE_BOMB.bossShare : m.health, events);
  }
  round.bombKills += round.kills - before;
  round.monsters = round.monsters.filter((m) => m.health > 0);
}

export function updateStageBomb(round: Round, events: GameEvent[]): void {
  const { player } = round;
  if (round.time >= round.bombAt) {
    const angle = random(round.rng) * Math.PI * 2;
    round.bomb = { x: player.x + Math.cos(angle) * STAGE_BOMB.distance, y: player.y + Math.sin(angle) * STAGE_BOMB.distance };
    round.bombAt = Infinity;
    events.push({ type: "bombPlaced" });
  }
  const { bomb } = round;
  if (!bomb || Math.hypot(player.x - bomb.x, player.y - bomb.y) >= STAGE_BOMB.reach) return;
  round.bomb = null;
  detonate(round, events);
}
