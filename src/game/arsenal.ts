import type { Weapon, WeaponId } from "./arms";
import type { GameEvent } from "./events";
import type { Blade, Mine, Monster, Rocket, Round, Vector } from "./state";
import { ARSENAL, PLAYER } from "./tuning";
import { damageMonster, fireShots, nearestMonster } from "./weapons";

export function addWeapon(round: Round, id: WeaponId): void {
  round.weapons.push({ id, step: 1, timer: 0 });
}

/** Weapon steps and the shared damage upgrade both raise the damage. */
function damageOf(round: Round, weapon: Weapon): number {
  const power = round.player.damage / PLAYER.damage;
  return ARSENAL[weapon.id].damage * (1 + ARSENAL.stepBonus * (weapon.step - 1)) * power;
}

function delayOf(round: Round, weapon: Weapon): number {
  const base = weapon.id === "mine" ? ARSENAL.mine.delay - ARSENAL.mine.delayPerStep * (weapon.step - 1) : ARSENAL[weapon.id].delay;
  return base * (round.player.shotDelay / PLAYER.shotDelay);
}

function explode(round: Round, at: Vector, radius: number, damage: number, events: GameEvent[]): void {
  events.push({ type: "explosion", x: at.x, y: at.y, radius });
  for (const m of round.monsters) {
    if (Math.hypot(m.x - at.x, m.y - at.y) < radius + m.radius) damageMonster(round, m, damage, events);
  }
}

/** Returns false when the weapon waits for a target. */
type Fire = (round: Round, weapon: Weapon, events: GameEvent[]) => boolean;

const fireRocket: Fire = (round, weapon, events) => {
  const { player } = round;
  const target = nearestMonster(round, player, ARSENAL.rocket.range);
  if (!target) return false;
  const angle = Math.atan2(target.y - player.y, target.x - player.x);
  round.rockets.push({
    x: player.x,
    y: player.y,
    angle,
    target,
    timeLeft: ARSENAL.rocket.life,
    damage: damageOf(round, weapon),
    radius: ARSENAL.rocket.radius + ARSENAL.rocket.radiusPerStep * (weapon.step - 1),
  });
  events.push({ type: "rocket", x: player.x, y: player.y });
  return true;
};

const fireLaser: Fire = (round, weapon, events) => {
  const { player } = round;
  const target = nearestMonster(round, player, ARSENAL.laser.range);
  if (!target) return false;
  const length = Math.hypot(target.x - player.x, target.y - player.y) || 1;
  const ux = (target.x - player.x) / length;
  const uy = (target.y - player.y) / length;
  const { range } = ARSENAL.laser;
  const width = ARSENAL.laser.width + ARSENAL.laser.widthPerStep * (weapon.step - 1);
  const damage = damageOf(round, weapon);
  events.push({ type: "laser", x: player.x, y: player.y, toX: player.x + ux * range, toY: player.y + uy * range, width });
  for (const m of round.monsters) {
    const dx = m.x - player.x;
    const dy = m.y - player.y;
    const along = dx * ux + dy * uy;
    const across = Math.abs(dx * uy - dy * ux);
    if (along > 0 && along < range && across < width + m.radius) damageMonster(round, m, damage, events);
  }
  return true;
};

const fireLightning: Fire = (round, weapon, events) => {
  const { player } = round;
  let target = nearestMonster(round, player, ARSENAL.lightning.range);
  if (!target) return false;
  const struck = new Set([target]);
  const jumps = ARSENAL.lightning.jumps + weapon.step - 1;
  while (target && struck.size <= jumps) {
    const next: Monster | null = nearestMonster(round, target, ARSENAL.lightning.jumpRange, struck);
    if (!next) break;
    struck.add(next);
    target = next;
  }
  const points = [{ x: player.x, y: player.y }, ...[...struck].map((m) => ({ x: m.x, y: m.y }))];
  events.push({ type: "lightning", points });
  const damage = damageOf(round, weapon);
  for (const m of struck) damageMonster(round, m, damage, events);
  return true;
};

const fireSaw: Fire = (round, weapon, events) => {
  const { player } = round;
  const target = nearestMonster(round, player, ARSENAL.saw.range);
  if (!target) return false;
  const aim = Math.atan2(target.y - player.y, target.x - player.x);
  const count = 1 + Math.floor((weapon.step - 1) / 2);
  for (let i = 0; i < count; i++) {
    round.blades.push({
      x: player.x,
      y: player.y,
      angle: aim + (i * Math.PI * 2) / count,
      age: 0,
      returning: false,
      damage: damageOf(round, weapon),
      alreadyHit: new Set(),
    });
  }
  events.push({ type: "saw", x: player.x, y: player.y });
  return true;
};

const layMine: Fire = (round, weapon, events) => {
  const { x, y } = round.player;
  round.mines.push({
    x,
    y,
    age: 0,
    damage: damageOf(round, weapon),
    radius: ARSENAL.mine.radius + ARSENAL.mine.radiusPerStep * (weapon.step - 1),
  });
  if (round.mines.length > ARSENAL.mine.max) round.mines.shift();
  events.push({ type: "mine", x, y });
  return true;
};

const fireFlame: Fire = (round, weapon, events) => {
  const { player } = round;
  const { spread } = ARSENAL.flame;
  const range = ARSENAL.flame.range + ARSENAL.flame.rangePerStep * (weapon.step - 1);
  const angle = Math.atan2(player.aim.y, player.aim.x);
  const within = round.monsters.filter((m) => {
    const dx = m.x - player.x;
    const dy = m.y - player.y;
    const distance = Math.hypot(dx, dy);
    if (m.health <= 0 || distance >= range + m.radius) return false;
    // how far off the flame the monster stands, allowing for its size
    const off = Math.abs(Math.atan2(Math.sin(Math.atan2(dy, dx) - angle), Math.cos(Math.atan2(dy, dx) - angle)));
    return distance <= m.radius || off < spread + Math.asin(m.radius / distance);
  });
  if (!within.length) return false;
  events.push({ type: "torch", x: player.x, y: player.y, angle, range, spread });
  const damage = damageOf(round, weapon);
  for (const m of within) {
    damageMonster(round, m, damage, events);
    if (m.kind === "boss") continue;
    // the blast of the flame holds the monsters off
    const distance = Math.hypot(m.x - player.x, m.y - player.y) || 1;
    m.x += ((m.x - player.x) / distance) * ARSENAL.flame.push;
    m.y += ((m.y - player.y) / distance) * ARSENAL.flame.push;
  }
  return true;
};

/** Where the drone of a weapon is just now. Always a list of one. */
export function dronePositions(round: Round, _weapon: Weapon): Vector[] {
  const { orbit, turnSpeed } = ARSENAL.drone;
  const angle = round.time * turnSpeed;
  return [{ x: round.player.x + Math.cos(angle) * orbit, y: round.player.y + Math.sin(angle) * orbit }];
}

/** The drone shoots at what is nearest to itself. */
const fireDrone: Fire = (round, weapon, events) => {
  let fired = false;
  for (const from of dronePositions(round, weapon)) {
    const target = nearestMonster(round, from, ARSENAL.drone.range);
    if (!target) continue;
    events.push({ type: "zap", x: from.x, y: from.y, toX: target.x, toY: target.y });
    damageMonster(round, target, damageOf(round, weapon), events);
    fired = true;
  }
  return fired;
};

const FIRE: Record<WeaponId, Fire> = {
  flame: fireFlame,
  drone: fireDrone,
  shot: (round, weapon, events) => fireShots(round, damageOf(round, weapon), events),
  rocket: fireRocket,
  laser: fireLaser,
  lightning: fireLightning,
  saw: fireSaw,
  mine: layMine,
};

export function updateWeapons(round: Round, dt: number, events: GameEvent[]): void {
  for (const weapon of round.weapons) {
    weapon.timer -= dt;
    if (weapon.timer > 0) continue;
    if (FIRE[weapon.id](round, weapon, events)) weapon.timer = delayOf(round, weapon);
  }
}

/** Returns false when the rocket is spent. */
function flyRocket(round: Round, rocket: Rocket, dt: number, events: GameEvent[]): boolean {
  if (!rocket.target || rocket.target.health <= 0) rocket.target = nearestMonster(round, rocket, ARSENAL.rocket.range);
  const { target } = rocket;
  if (target) rocket.angle = Math.atan2(target.y - rocket.y, target.x - rocket.x);
  rocket.x += Math.cos(rocket.angle) * ARSENAL.rocket.speed * dt;
  rocket.y += Math.sin(rocket.angle) * ARSENAL.rocket.speed * dt;
  rocket.timeLeft -= dt;
  const hit = round.monsters.some((m) => m.health > 0 && Math.hypot(m.x - rocket.x, m.y - rocket.y) < m.radius + 5);
  if (!hit && rocket.timeLeft > 0) return true;
  explode(round, rocket, rocket.radius, rocket.damage, events);
  return false;
}

/** Returns false when the blade is back. */
function flyBlade(round: Round, blade: Blade, dt: number, events: GameEvent[]): boolean {
  const { speed, outTime, reach } = ARSENAL.saw;
  blade.age += dt;
  if (!blade.returning && blade.age >= outTime) {
    blade.returning = true;
    blade.alreadyHit.clear();
  }
  if (blade.returning) {
    const dx = round.player.x - blade.x;
    const dy = round.player.y - blade.y;
    const distance = Math.hypot(dx, dy);
    if (distance <= speed * dt + 8) return false;
    blade.x += (dx / distance) * speed * dt;
    blade.y += (dy / distance) * speed * dt;
  } else {
    blade.x += Math.cos(blade.angle) * speed * dt;
    blade.y += Math.sin(blade.angle) * speed * dt;
  }
  for (const m of round.monsters) {
    if (m.health <= 0 || blade.alreadyHit.has(m)) continue;
    if (Math.hypot(m.x - blade.x, m.y - blade.y) >= m.radius + reach) continue;
    blade.alreadyHit.add(m);
    damageMonster(round, m, blade.damage, events);
  }
  return true;
}

/** Returns false when the mine has exploded or faded. */
function waitMine(round: Round, mine: Mine, dt: number, events: GameEvent[]): boolean {
  mine.age += dt;
  if (mine.age > ARSENAL.mine.life) return false;
  if (mine.age < ARSENAL.mine.armTime) return true;
  const near = round.monsters.some((m) => m.health > 0 && Math.hypot(m.x - mine.x, m.y - mine.y) < m.radius + ARSENAL.mine.trigger);
  if (!near) return true;
  explode(round, mine, mine.radius, mine.damage, events);
  return false;
}

export function moveHazards(round: Round, dt: number, events: GameEvent[]): void {
  round.rockets = round.rockets.filter((r) => flyRocket(round, r, dt, events));
  round.blades = round.blades.filter((b) => flyBlade(round, b, dt, events));
  round.mines = round.mines.filter((m) => waitMine(round, m, dt, events));
}
