import type { GameEvent } from "./events";
import { startSuper } from "./mastery";
import type { Round } from "./state";
import { SHIELD } from "./tuning";

/** The figures to play as. The ids are what is saved; the names are what is shown. */
export const HEROES = ["astro", "nova", "vex"] as const;

export type Hero = (typeof HEROES)[number];

export const HERO_NAMES: Record<Hero, string> = { astro: "DUTCH", nova: "RIPLEY", vex: "VEX" };

/** All harm to the player comes through here. A shield may stop it; true if it got through. */
export function hurtPlayer(round: Round, amount: number, events: GameEvent[]): boolean {
  // Dutch cannot be touched while his strength works; Ripley's only stops the hit that starts it
  if (round.hero === "astro" && round.superTime > 0) return false;
  if (round.player.shield) {
    if (round.shieldTime > 0) return false;
    if (round.shieldWait <= 0) {
      round.shieldTime = SHIELD.active;
      round.shieldWait = SHIELD.recharge - SHIELD.lessPerStep * (round.player.shield - 1);
      events.push({ type: "shield" });
      return false;
    }
  }
  if (startSuper(round, events)) return false;
  round.player.health -= amount;
  events.push({ type: "damaged", amount });
  return true;
}

export function updateShield(round: Round, dt: number): void {
  round.shieldTime = Math.max(0, round.shieldTime - dt);
  round.shieldWait = Math.max(0, round.shieldWait - dt);
}
