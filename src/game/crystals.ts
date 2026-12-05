import type { GameEvent } from "./events";
import { nextCrystalsNeeded, type Round } from "./state";
import { CRYSTALS } from "./tuning";

export function dropCrystal(round: Round, x: number, y: number, value: number): void {
  round.crystals.push({ x, y, value, pulled: false, age: 0 });
  if (round.crystals.length > CRYSTALS.max) round.crystals.shift();
}

export function collectCrystals(round: Round, dt: number, events: GameEvent[]): void {
  const { player } = round;
  round.crystals = round.crystals.filter((c) => {
    const dx = player.x - c.x;
    const dy = player.y - c.y;
    const distance = Math.hypot(dx, dy) || 1;
    c.age += dt;
    if (distance < player.pickupReach) c.pulled = true;
    if (!c.pulled && c.age >= CRYSTALS.lifetime) return false;
    if (c.pulled) {
      const travel = Math.min(CRYSTALS.pullSpeed * dt, distance);
      c.x += (dx / distance) * travel;
      c.y += (dy / distance) * travel;
    }
    if (distance >= CRYSTALS.collectDistance) return true;
    round.crystalProgress += c.value;
    events.push({ type: "crystal", value: c.value });
    return false;
  });
}

export const levelDue = (round: Round): boolean => round.crystalProgress >= round.crystalsNeeded;

export function takeLevel(round: Round): void {
  round.crystalProgress -= round.crystalsNeeded;
  round.level++;
  round.crystalsNeeded = nextCrystalsNeeded(round.crystalsNeeded);
}
