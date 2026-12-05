import { dropCrystal } from "./crystals";
import { gainPower, powerOfStage } from "./powers";
import type { GameEvent } from "./events";
import { random } from "./random";
import type { Monster, Round, Shot, Vector } from "./state";
import { BLAST, BOSS, FLASH_TIME, MONSTERS, ORBS, SHOT, STAGES, VEX } from "./tuning";

function defeat(round: Round, m: Monster, events: GameEvent[]): void {
  round.kills++;
  events.push({ type: "kill", kind: m.kind, tier: m.tier, x: m.x, y: m.y });
  const { player } = round;
  if (round.hero === "vex" && round.kills % VEX.healEvery === 0 && player.health < player.maxHealth) {
    player.health = Math.min(player.maxHealth, player.health + VEX.heal);
    events.push({ type: "leech", x: m.x, y: m.y, toX: player.x, toY: player.y });
  }
  if (m.kind !== "boss") {
    dropCrystal(round, m.x, m.y, m.crystalValue);
    return;
  }
  for (let i = 0; i < BOSS.crystals; i++) {
    const x = m.x + (random(round.rng) - 0.5) * BOSS.spread;
    const y = m.y + (random(round.rng) - 0.5) * BOSS.spread;
    dropCrystal(round, x, y, BOSS.crystalValue);
  }
  round.player.health = Math.min(round.player.maxHealth, round.player.health + BOSS.heal);
  round.bossKills++;
  events.push({ type: "bossDefeated", x: m.x, y: m.y });
  const power = powerOfStage(round.stage);
  if (power) gainPower(round, power);
  if (round.stage >= STAGES.count) {
    round.won = true;
    events.push({ type: "victory" });
  } else {
    round.stage++;
    round.stageCleared = true;
    round.nextBossAt = round.time + BOSS.after;
    events.push({ type: "stage", stage: round.stage });
  }
}

export function damageMonster(round: Round, m: Monster, amount: number, events: GameEvent[]): void {
  if (m.health <= 0) return;
  m.health -= amount;
  m.flash = FLASH_TIME;
  events.push({ type: "hit", kind: m.kind, x: m.x, y: m.y });
  if (m.health <= 0) defeat(round, m, events);
}

export function nearestMonster(round: Round, from: Vector, range: number, skip?: ReadonlySet<Monster>): Monster | null {
  let nearest: Monster | null = null;
  let best = range * range;
  for (const m of round.monsters) {
    if (m.health <= 0 || skip?.has(m)) continue;
    const squared = (m.x - from.x) ** 2 + (m.y - from.y) ** 2;
    if (squared < best) {
      best = squared;
      nearest = m;
    }
  }
  return nearest;
}

/** One volley of normal shots. Returns false when nothing is in range. */
export function fireShots(round: Round, damage: number, events: GameEvent[]): boolean {
  const { player } = round;
  const target = nearestMonster(round, player, SHOT.range);
  if (!target) return false;
  const aim = Math.atan2(target.y - player.y, target.x - player.x);
  for (let i = 0; i < player.shotsPerVolley; i++) {
    const angle = aim + (i - (player.shotsPerVolley - 1) / 2) * SHOT.spread;
    round.shots.push({
      x: player.x,
      y: player.y,
      vx: Math.cos(angle) * SHOT.speed,
      vy: Math.sin(angle) * SHOT.speed,
      timeLeft: SHOT.life,
      pierceLeft: player.pierce,
      damage,
      alreadyHit: new Set(),
    });
  }
  events.push({ type: "shot", x: player.x, y: player.y });
  return true;
}

function pushBack(m: Monster, shot: Shot): void {
  const distance = MONSTERS[m.kind].pushBack;
  const speed = Math.hypot(shot.vx, shot.vy) || 1;
  m.x += (shot.vx / speed) * distance;
  m.y += (shot.vy / speed) * distance;
}

export function moveShots(round: Round, dt: number, events: GameEvent[]): void {
  for (const shot of round.shots) {
    if (shot.timeLeft <= 0) continue;
    shot.x += shot.vx * dt;
    shot.y += shot.vy * dt;
    shot.timeLeft -= dt;
    for (const m of round.monsters) {
      if (m.health <= 0 || shot.alreadyHit.has(m)) continue;
      if ((m.x - shot.x) ** 2 + (m.y - shot.y) ** 2 >= (m.radius + SHOT.reach) ** 2) continue;
      shot.alreadyHit.add(m);
      damageMonster(round, m, shot.damage, events);
      pushBack(m, shot);
      if (shot.pierceLeft-- <= 0) {
        shot.timeLeft = 0;
        break;
      }
    }
  }
}

export function orbPosition(round: Round, index: number): Vector {
  const angle = round.orbitAngle + (index * Math.PI * 2) / round.player.orbs;
  return { x: round.player.x + Math.cos(angle) * ORBS.radius, y: round.player.y + Math.sin(angle) * ORBS.radius };
}

export function updateOrbs(round: Round, dt: number, events: GameEvent[]): void {
  round.orbitAngle += dt * ORBS.turnSpeed;
  const orbs = Array.from({ length: round.player.orbs }, (_, i) => orbPosition(round, i));
  if (!orbs.length) return;
  for (const m of round.monsters) {
    if (m.orbCooldown > 0) continue;
    if (orbs.some((o) => Math.hypot(m.x - o.x, m.y - o.y) < m.radius + ORBS.size)) {
      damageMonster(round, m, ORBS.baseDamage + round.player.damage * ORBS.damageShare, events);
      m.orbCooldown = ORBS.cooldown;
    }
  }
}

export const blastRadius = (step: number): number => BLAST.baseRadius + step * BLAST.radiusPerStep;

export function updateBlast(round: Round, dt: number, events: GameEvent[]): void {
  const { player } = round;
  if (!player.blastStep) return;
  round.blastTimer -= dt;
  if (round.blastTimer > 0) return;
  round.blastTimer = BLAST.baseDelay - player.blastStep * BLAST.delayPerStep;
  const radius = blastRadius(player.blastStep);
  events.push({ type: "blast", radius, x: player.x, y: player.y });
  for (const m of round.monsters) {
    if (Math.hypot(m.x - player.x, m.y - player.y) < radius + m.radius) {
      damageMonster(round, m, BLAST.baseDamage + player.blastStep * BLAST.damagePerStep, events);
    }
  }
}
