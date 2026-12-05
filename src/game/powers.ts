import type { GameEvent } from "./events";
import type { Monster, Round, Vector } from "./state";
import { PLAYER, POWERS, WEAK_FACTOR, WEAKNESS } from "./tuning";
import { damageMonster, nearestMonster } from "./weapons";

export const POWER_IDS = ["ice", "slam", "fire"] as const;

export type PowerId = (typeof POWER_IDS)[number];

export const POWER_NAMES: Record<PowerId, string> = { ice: "ISVAPEN", slam: "MARKSLAG", fire: "ELDVAPEN" };

/** The power the boss of a stage leaves behind, if any. */
export const powerOfStage = (stage: number): PowerId | null => POWER_IDS.find((id) => POWERS[id].fromStage === stage) ?? null;

/** Adds a power to the collection and makes it the active one. */
export function gainPower(round: Round, id: PowerId): void {
  if (round.powers.includes(id)) return;
  round.powers.push(id);
  round.power = id;
}

/** The next power in the collection. */
export function nextPower(round: Round): void {
  if (!round.powers.length) return;
  const at = round.power ? round.powers.indexOf(round.power) : -1;
  round.power = round.powers[(at + 1) % round.powers.length]!;
}

const near = (a: Vector, b: Vector, reach: number) => Math.hypot(a.x - b.x, a.y - b.y) < reach;

/** What a power does to a monster, counting the astronaut's strength and a boss's weakness. */
function damageAgainst(round: Round, m: Monster, id: PowerId, base: number): number {
  const damage = (base * round.player.damage) / PLAYER.damage;
  if (m.kind !== "boss" || WEAKNESS[round.stage] !== id) return damage;
  m.weakFlash = 0.7;
  return damage * WEAK_FACTOR;
}

/** Ice and fire both shoot at the nearest monster. */
function shoot(round: Round, kind: "ice" | "fire", dt: number, events: GameEvent[]): void {
  const { player } = round;
  const weapon = POWERS[kind];
  round.powerWait[kind] -= dt;
  const target = round.powerWait[kind] <= 0 ? nearestMonster(round, player, weapon.range) : null;
  if (!target) return;
  round.powerWait[kind] = weapon.delay;
  const toward = Math.atan2(target.y - player.y, target.x - player.x);
  for (let i = 0; i < weapon.count; i++) {
    const angle = toward + (i - (weapon.count - 1) / 2) * weapon.spread;
    round.bolts.push({
      kind,
      x: player.x,
      y: player.y,
      vx: Math.cos(angle) * weapon.speed,
      vy: Math.sin(angle) * weapon.speed,
      life: weapon.life,
      damage: weapon.damage,
    });
  }
  events.push({ type: kind === "ice" ? "ice" : "flame" });
}

function strike(round: Round, m: Monster, kind: "ice" | "fire", base: number, events: GameEvent[]): void {
  if (kind === "ice") {
    m.burning = 0;
    if (m.kind !== "boss") m.frozen = POWERS.ice.freeze;
  } else {
    m.frozen = 0;
    if (m.burning <= 0) m.burnWait = POWERS.fire.every;
    m.burning = POWERS.fire.burn;
    m.burnDamage = damageAgainst(round, m, "fire", POWERS.fire.burnDamage);
  }
  damageMonster(round, m, damageAgainst(round, m, kind, base), events);
}

function moveBolts(round: Round, dt: number, events: GameEvent[]): void {
  round.bolts = round.bolts.filter((bolt) => {
    bolt.x += bolt.vx * dt;
    bolt.y += bolt.vy * dt;
    bolt.life -= dt;
    const struck = round.monsters.find((m) => m.health > 0 && near(m, bolt, m.radius + POWERS[bolt.kind].reach));
    if (!struck) return bolt.life > 0;
    strike(round, struck, bolt.kind, bolt.damage, events);
    return false;
  });
}

/** Monsters alight go on losing health, in bites so that they do not flash every frame. */
function burn(round: Round, dt: number, events: GameEvent[]): void {
  for (const m of round.monsters) {
    m.weakFlash = Math.max(0, m.weakFlash - dt);
    if (m.burning <= 0 || m.health <= 0) continue;
    m.burning = Math.max(0, m.burning - dt);
    m.burnWait -= dt;
    if (m.burnWait > 0) continue;
    m.burnWait += POWERS.fire.every;
    damageMonster(round, m, m.burnDamage, events);
  }
}

function throwBack(round: Round, m: Monster): void {
  const dx = m.x - round.player.x;
  const dy = m.y - round.player.y;
  const distance = Math.hypot(dx, dy) || 1;
  m.x += (dx / distance) * POWERS.slam.push;
  m.y += (dy / distance) * POWERS.slam.push;
}

function slam(round: Round, dt: number, events: GameEvent[]): void {
  const { player } = round;
  round.powerWait.slam -= dt;
  if (round.powerWait.slam > 0 || !nearestMonster(round, player, POWERS.slam.trigger)) return;
  round.powerWait.slam = POWERS.slam.delay;
  events.push({ type: "blast", slam: true, x: player.x, y: player.y, radius: POWERS.slam.radius });
  for (const m of round.monsters) {
    if (m.health <= 0 || !near(m, player, POWERS.slam.radius + m.radius)) continue;
    if (m.kind !== "boss") throwBack(round, m);
    damageMonster(round, m, damageAgainst(round, m, "slam", POWERS.slam.damage), events);
  }
}

export function updatePowers(round: Round, dt: number, events: GameEvent[]): void {
  if (round.power === "slam") slam(round, dt, events);
  else if (round.power) shoot(round, round.power, dt, events);
  moveBolts(round, dt, events);
  burn(round, dt, events);
}
