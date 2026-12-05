import { createRng, type Rng } from "./random";
import { BOSS, LEVELS, PLAYER } from "./tuning";
import type { UpgradeId } from "./upgrades";

export interface Vector {
  x: number;
  y: number;
}

/** Size of the visible area in game units; monsters appear just outside it. */
export interface View {
  width: number;
  height: number;
}

export interface Player {
  x: number;
  y: number;
  health: number;
  maxHealth: number;
  speed: number;
  shotDelay: number;
  shotsPerVolley: number;
  damage: number;
  pierce: number;
  orbs: number;
  blastStep: number;
  pickupReach: number;
  facing: 1 | -1;
}

export type MonsterKind = "blob" | "bat" | "tank" | "boss";

export interface Monster {
  kind: MonsterKind;
  x: number;
  y: number;
  health: number;
  maxHealth: number;
  speed: number;
  radius: number;
  contactDamage: number;
  crystalValue: number;
  orbCooldown: number;
  flash: number;
}

export interface Shot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  timeLeft: number;
  pierceLeft: number;
  alreadyHit: Set<Monster>;
}

export interface Crystal {
  x: number;
  y: number;
  value: number;
  pulled: boolean;
}

export interface Round {
  rng: Rng;
  time: number;
  kills: number;
  level: number;
  crystalProgress: number;
  crystalsNeeded: number;
  spawnTimer: number;
  shotTimer: number;
  blastTimer: number;
  orbitAngle: number;
  nextBossAt: number;
  player: Player;
  monsters: Monster[];
  shots: Shot[];
  crystals: Crystal[];
  upgradeSteps: Partial<Record<UpgradeId, number>>;
  offered: UpgradeId[];
}

export const nextCrystalsNeeded = (previous: number): number => Math.round(previous * LEVELS.growth + LEVELS.extra);

export function createRound(seed: number): Round {
  return {
    rng: createRng(seed),
    time: 0,
    kills: 0,
    level: 1,
    crystalProgress: 0,
    crystalsNeeded: LEVELS.firstNeed,
    spawnTimer: 0,
    shotTimer: 0,
    blastTimer: 0,
    orbitAngle: 0,
    nextBossAt: BOSS.every,
    player: {
      x: 0,
      y: 0,
      health: PLAYER.health,
      maxHealth: PLAYER.health,
      speed: PLAYER.speed,
      shotDelay: PLAYER.shotDelay,
      shotsPerVolley: PLAYER.shotsPerVolley,
      damage: PLAYER.damage,
      pierce: 0,
      orbs: 0,
      blastStep: 0,
      pickupReach: PLAYER.pickupReach,
      facing: 1,
    },
    monsters: [],
    shots: [],
    crystals: [],
    upgradeSteps: {},
    offered: [],
  };
}
