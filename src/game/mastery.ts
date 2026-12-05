/** Levels that stay with a figure between rounds, and what they bring. */
import type { GameEvent } from "./events";
import type { Hero } from "./heroes";
import type { Round } from "./state";
import { MASTERY, PLAYER, VEX } from "./tuning";
import { damageMonster } from "./weapons";

export const LEVEL_CAP = 10;

export type Experience = Record<Hero, number>;

export const noExperience = (): Experience => ({ astro: 0, nova: 0, vex: 0 });

export const xpFor = (round: Round): number => round.kills * MASTERY.perKill + round.bossKills * MASTERY.perBoss;

/** Experience needed to stand at a level. */
export const xpToReach = (level: number): number => (MASTERY.step * level * (level - 1)) / 2;

export function levelOf(xp: number): number {
  let level = 1;
  while (level < LEVEL_CAP && xp >= xpToReach(level + 1)) level++;
  return level;
}

export function rewardAt(hero: Hero, level: number): string | null {
  if (level === 2) return "+5 liv";
  if (level === 3) return "ny dräktfärg";
  if (level === 5) return "gratis kort i början";
  if (level === 7) return "+5 % fart";
  if (level === LEVEL_CAP) return { astro: "superkraft: odödlig", nova: "superkraft: blixtrusning", vex: "superkraft: svärmvrål" }[hero];
  return null;
}

/** Health and speed as they are at a level. */
export const statsAt = (level: number, stats: { health: number; speed: number }) => ({
  health: stats.health + (level >= 2 ? MASTERY.health : 0),
  speed: stats.speed * (level >= 7 ? 1 + MASTERY.speed : 1),
});

export function applyMastery(round: Round, level: number): void {
  const { player } = round;
  const { health, speed } = statsAt(level, { health: player.maxHealth, speed: player.speed });
  round.mastery = level;
  player.health = player.maxHealth = health;
  player.speed = speed;
}

/** At the highest level a hit sets the figure's own strength going; true if it just did. */
export function startSuper(round: Round, events: GameEvent[]): boolean {
  if (round.mastery < LEVEL_CAP || round.superWait > 0) return false;
  round.superTime = round.hero === "vex" ? VEX.roar.time : MASTERY.superTime;
  round.superWait = MASTERY.superRecharge;
  events.push({ type: "super" });
  if (round.hero === "vex") roar(round, events);
  return true;
}

/** Everything near is hurt and thrown back; a boss only hurt. */
function roar(round: Round, events: GameEvent[]): void {
  const { player } = round;
  const { radius, push, damage } = VEX.roar;
  events.push({ type: "blast", x: player.x, y: player.y, radius, slam: true });
  for (const m of round.monsters) {
    const distance = Math.hypot(m.x - player.x, m.y - player.y);
    if (m.health <= 0 || distance >= radius + m.radius) continue;
    if (m.kind !== "boss") {
      const angle = Math.atan2(m.y - player.y, m.x - player.x);
      m.x += Math.cos(angle) * push;
      m.y += Math.sin(angle) * push;
    }
    damageMonster(round, m, (damage * player.damage) / PLAYER.damage, events);
  }
}

/** How much faster the figure moves just now. */
export const pace = (round: Round): number => (round.hero === "nova" && round.superTime > 0 ? MASTERY.rush : 1);

export function updateSuper(round: Round, dt: number, events: GameEvent[]): void {
  round.superWait = Math.max(0, round.superWait - dt);
  if (round.superTime <= 0) return;
  round.superTime = Math.max(0, round.superTime - dt);
  if (round.hero !== "nova") return;
  // the rush shocks what it passes, in bites
  round.zapWait -= dt;
  if (round.zapWait > 0) return;
  const { player } = round;
  const near = round.monsters.filter((m) => m.health > 0 && Math.hypot(m.x - player.x, m.y - player.y) < MASTERY.zapReach + m.radius);
  if (!near.length) return;
  round.zapWait = MASTERY.zapEvery;
  for (const m of near) damageMonster(round, m, (MASTERY.zapDamage * player.damage) / PLAYER.damage, events);
}
