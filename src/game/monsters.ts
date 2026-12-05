import { hurtPlayer } from "./heroes";
import type { GameEvent } from "./events";
import { random } from "./random";
import type { Monster, MonsterKind, Round, View } from "./state";
import { ATTACKS, BOSS_ATTACKS, CROWD, MONSTERS, STAGES, SWARM, TIERS_FROM } from "./tuning";

export function createMonster(kind: MonsterKind, x: number, y: number, time: number, stage = 1): Monster {
  const base = MONSTERS[kind];
  const earlier = kind === "boss" ? stage - 1 : 0;
  const health = base.health * (1 + time / SWARM.healthGrowthTime) * (1 + STAGES.healthPerStage * earlier);
  const attacks = kind === "boss" && BOSS_ATTACKS[stage - 1]!.attacks.length > 0;
  return {
    frozen: 0,
    burning: 0,
    burnWait: 0,
    burnDamage: 0,
    weakFlash: 0,
    attack: attacks ? { phase: "wait", timer: ATTACKS.firstWait, index: 0, aim: { x: 0, y: 0 }, trailTimer: 0 } : null,
    kind,
    tier: kind === "boss" ? 0 : TIERS_FROM.filter((from) => time >= from).length,
    x,
    y,
    health,
    maxHealth: health,
    speed: base.speed * (1 + Math.min(1, time / SWARM.speedGrowthTime)) * (1 + STAGES.speedPerStage * earlier),
    radius: base.radius,
    contactDamage: base.contactDamage * (1 + STAGES.damagePerStage * earlier),
    crystalValue: base.crystalValue,
    orbCooldown: 0,
    flash: 0,
  };
}

function spawnOutsideView(round: Round, kind: MonsterKind, view: View): Monster {
  const angle = random(round.rng) * Math.PI * 2;
  const distance = Math.hypot(view.width, view.height) / 2 + SWARM.spawnMargin;
  const monster = createMonster(
    kind,
    round.player.x + Math.cos(angle) * distance,
    round.player.y + Math.sin(angle) * distance,
    round.time,
    round.stage,
  );
  round.monsters.push(monster);
  return monster;
}

function ordinaryKind(round: Round): MonsterKind {
  const roll = random(round.rng);
  if (round.time > SWARM.tankFrom && roll < SWARM.tankShare) return "tank";
  const bats = Math.min(CROWD.mostBats, CROWD.batShareFirstStage + CROWD.batSharePerStage * (round.stage - 1));
  if (round.time > SWARM.batFrom && roll < bats) return "bat";
  return "blob";
}

/** Seconds until the next ordinary monster: shorter as time passes and with every stage. */
function spawnDelay(round: Round): number {
  const base = Math.max(SWARM.shortestInterval, SWARM.firstInterval - round.time / SWARM.intervalShrinkTime);
  const along = (round.stage - 1) / (STAGES.count - 1);
  return base * (CROWD.delayFirstStage + (CROWD.delayLastStage - CROWD.delayFirstStage) * along);
}

export function updateSpawning(round: Round, view: View, dt: number, events: GameEvent[]): void {
  round.spawnTimer -= dt;
  const room = Math.min(CROWD.mostRoom, CROWD.roomFirstStage + CROWD.roomPerStage * (round.stage - 1));
  if (round.spawnTimer <= 0 && round.monsters.filter((m) => m.kind !== "boss").length < room) {
    round.spawnTimer = spawnDelay(round);
    spawnOutsideView(round, ordinaryKind(round), view);
  }
  if (round.time >= round.nextBossAt) {
    round.nextBossAt = Infinity;
    const boss = spawnOutsideView(round, "boss", view);
    events.push({ type: "bossArrived", x: boss.x, y: boss.y });
  }
}

/** Keeps monsters from stacking into one. */
function separate(monsters: Monster[]): void {
  for (let i = 0; i < monsters.length; i++) {
    const a = monsters[i]!;
    for (let j = i + 1; j < monsters.length; j++) {
      const b = monsters[j]!;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const min = (a.radius + b.radius) * 0.8;
      const squared = dx * dx + dy * dy;
      if (squared >= min * min || squared <= 0.01) continue;
      const distance = Math.sqrt(squared);
      const push = ((min - distance) / distance) * 0.25;
      a.x -= dx * push;
      a.y -= dy * push;
      b.x += dx * push;
      b.y += dy * push;
    }
  }
}

export function moveMonsters(round: Round, view: View, dt: number, events: GameEvent[]): void {
  const { player } = round;
  const tooFar = Math.hypot(view.width, view.height);
  let damage = 0;
  for (const m of round.monsters) {
    const dx = player.x - m.x;
    const dy = player.y - m.y;
    const distance = Math.hypot(dx, dy) || 1;
    m.flash -= dt;
    m.orbCooldown -= dt;
    // frozen solid: it neither moves nor bites
    if (m.frozen > 0) {
      m.frozen = Math.max(0, m.frozen - dt);
      continue;
    }
    // a boss stands still while warning, and its charge moves it elsewhere
    if (!m.attack || m.attack.phase === "wait") {
      m.x += (dx / distance) * m.speed * dt;
      m.y += (dy / distance) * m.speed * dt;
    }
    if (distance < m.radius + 8) damage += m.contactDamage * dt * SWARM.contactFactor;
    // far behind: bring it around to the other side
    if (distance > tooFar) {
      m.x = player.x + dx * 0.6;
      m.y = player.y + dy * 0.6;
    }
  }
  if (damage > 0) hurtPlayer(round, damage, events);
  separate(round.monsters);
}
