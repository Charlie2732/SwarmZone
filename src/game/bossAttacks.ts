import type { GameEvent } from "./events";
import { createMonster } from "./monsters";
import { random } from "./random";
import type { Hostile, Monster, Round, Vector } from "./state";
import { ATTACKS, BOSS_ATTACKS, type AttackName } from "./tuning";

export const attacksOf = (stage: number) => BOSS_ATTACKS[stage - 1]!;

/** The attack a boss is preparing or will do next. */
export function nextAttack(stage: number, m: Monster): AttackName {
  const { attacks } = attacksOf(stage);
  return attacks[m.attack!.index % attacks.length]!;
}

const strength = (stage: number) => 1 + ATTACKS.damagePerStage * Math.max(0, stage - 2);

/** Shots in the given directions, all alike. */
function throwShots(round: Round, m: Monster, kind: Hostile["kind"], angles: number[], events: GameEvent[]): void {
  const { speed, damage } = ATTACKS[kind];
  for (const angle of angles) {
    round.hostiles.push({
      x: m.x,
      y: m.y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: ATTACKS.shotLife,
      damage: damage * strength(round.stage),
      kind,
    });
  }
  events.push({ type: "volley" });
}

const fan = (toward: number, count: number, spread: number) => Array.from({ length: count }, (_, i) => toward + (i - (count - 1) / 2) * spread);

function perform(round: Round, m: Monster, name: AttackName, events: GameEvent[]): void {
  const { player } = round;
  const toward = Math.atan2(player.y - m.y, player.x - m.x);
  if (name === "ring") {
    const turn = random(round.rng);
    throwShots(round, m, "ring", Array.from({ length: ATTACKS.ring.count }, (_, i) => ((i + turn) / ATTACKS.ring.count) * Math.PI * 2), events);
  } else if (name === "frost") {
    throwShots(round, m, "frost", fan(toward, ATTACKS.frost.count, ATTACKS.frost.spread), events);
  } else if (name === "spit") {
    throwShots(round, m, "spit", fan(toward, ATTACKS.spit.count, ATTACKS.spit.spread), events);
  } else if (name === "slam") {
    events.push({ type: "explosion", x: m.x, y: m.y, radius: ATTACKS.slam.radius });
    if (Math.hypot(player.x - m.x, player.y - m.y) < ATTACKS.slam.radius) hurt(round, ATTACKS.slam.damage * strength(round.stage), events);
  } else if (name === "summon") {
    for (let i = 0; i < ATTACKS.summon.count; i++) {
      const angle = (i / ATTACKS.summon.count) * Math.PI * 2;
      const x = m.x + Math.cos(angle) * ATTACKS.summon.distance;
      const y = m.y + Math.sin(angle) * ATTACKS.summon.distance;
      round.monsters.push(createMonster(i % 2 ? "bat" : "blob", x, y, round.time));
    }
    events.push({ type: "volley" });
  }
}

function hurt(round: Round, amount: number, events: GameEvent[]): void {
  round.player.health -= amount;
  events.push({ type: "damaged", amount });
}

function drive(round: Round, m: Monster, dt: number, events: GameEvent[]): void {
  const attack = m.attack!;
  const { player } = round;
  if (attacksOf(round.stage).trail) {
    attack.trailTimer -= dt;
    if (attack.trailTimer <= 0) {
      attack.trailTimer = ATTACKS.fire.every;
      round.fires.push({ x: m.x, y: m.y, life: ATTACKS.fire.life, damage: ATTACKS.fire.damage * strength(round.stage) });
    }
  }
  attack.timer -= dt;
  if (attack.phase === "charge") {
    m.x += attack.aim.x * ATTACKS.charge.speed * dt;
    m.y += attack.aim.y * ATTACKS.charge.speed * dt;
  }
  if (attack.timer > 0) return;
  const name = nextAttack(round.stage, m);
  if (attack.phase === "wait") {
    const distance = Math.hypot(player.x - m.x, player.y - m.y) || 1;
    if (distance > ATTACKS.reach) return;
    attack.phase = "warn";
    attack.timer = ATTACKS[name].warning;
    attack.aim = { x: (player.x - m.x) / distance, y: (player.y - m.y) / distance };
    events.push({ type: "windup" });
    return;
  }
  if (attack.phase === "warn" && name === "charge") {
    attack.phase = "charge";
    attack.timer = ATTACKS.charge.time;
    events.push({ type: "volley" });
    return;
  }
  if (attack.phase === "warn") perform(round, m, name, events);
  attack.phase = "wait";
  attack.timer = Math.max(ATTACKS.shortestWait, ATTACKS.wait - ATTACKS.waitLessPerStage * (round.stage - 2));
  attack.index++;
}

/** Moves enemy shots and burns whoever stands in fire. */
function hazards(round: Round, dt: number, events: GameEvent[]): void {
  const { player } = round;
  const near = (at: Vector, reach: number) => Math.hypot(player.x - at.x, player.y - at.y) < reach;
  round.hostiles = round.hostiles.filter((h) => {
    h.x += h.vx * dt;
    h.y += h.vy * dt;
    h.life -= dt;
    if (!near(h, ATTACKS.shotReach)) return h.life > 0;
    hurt(round, h.damage, events);
    if (h.kind === "frost") player.slowed = ATTACKS.frost.slowTime;
    return false;
  });
  let burn = 0;
  for (const f of round.fires) {
    f.life -= dt;
    // overlapping patches burn no harder than the worst one
    if (f.life > 0 && near(f, ATTACKS.fire.radius)) burn = Math.max(burn, f.damage);
  }
  round.fires = round.fires.filter((f) => f.life > 0);
  if (burn) hurt(round, burn * dt, events);
}

export function updateBosses(round: Round, dt: number, events: GameEvent[]): void {
  for (const m of round.monsters.filter((other) => other.attack && other.health > 0)) drive(round, m, dt, events);
  hazards(round, dt, events);
}
