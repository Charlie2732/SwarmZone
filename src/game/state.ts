import type { Weapon, WeaponId } from "./arms";
import type { Hero } from "./heroes";
import type { PowerId } from "./powers";
import { createRng, type Rng } from "./random";
import { BOSS, LEVELS, PLAYER, HEART, HERO_STATS, STAGE_BOMB, VEX } from "./tuning";
import type { ChoiceId, UpgradeId } from "./upgrades";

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
  /** Steps of the shield card; none, no shield. */
  shield: number;
  facing: 1 | -1;
  /** The way last moved, a vector of length one. */
  aim: Vector;
  /** Seconds left of being slowed by ice. */
  slowed: number;
}

export type MonsterKind = "blob" | "bat" | "tank" | "boss";

/** Where a boss is in its attacks. */
export interface BossAttack {
  phase: "wait" | "warn" | "charge";
  timer: number;
  index: number;
  aim: Vector;
  trailTimer: number;
}

/** Something a boss has thrown. */
export interface Hostile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  damage: number;
  kind: "ring" | "frost" | "spit";
}

export interface Fire {
  x: number;
  y: number;
  life: number;
  /** Per second of standing in it. */
  damage: number;
}

export interface Bolt {
  kind: "ice" | "fire";
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  damage: number;
}

export interface Monster {
  /** Seconds left of standing frozen. */
  frozen: number;
  /** Seconds left of being alight, until the next bite of it, and what a bite takes. */
  burning: number;
  burnWait: number;
  burnDamage: number;
  /** Seconds left of showing that its weakness was hit. */
  weakFlash: number;
  /** Set for a boss that has attacks. */
  attack: BossAttack | null;
  kind: MonsterKind;
  /** How toughened it was when born: 0, 1 or 2. Decides its colour. */
  tier: number;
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
  damage: number;
  alreadyHit: Set<Monster>;
}

export interface Rocket {
  x: number;
  y: number;
  angle: number;
  target: Monster | null;
  timeLeft: number;
  damage: number;
  radius: number;
}

export interface Blade {
  x: number;
  y: number;
  angle: number;
  age: number;
  returning: boolean;
  damage: number;
  alreadyHit: Set<Monster>;
}

export interface Mine {
  x: number;
  y: number;
  age: number;
  damage: number;
  radius: number;
}

export interface Crystal {
  x: number;
  y: number;
  value: number;
  pulled: boolean;
  /** Seconds since it was dropped. */
  age: number;
}

export interface Round {
  rng: Rng;
  time: number;
  kills: number;
  bossKills: number;
  /** Monsters blown up by the bombs of the stages. */
  bombKills: number;
  /** How many of the counts above have already been given to the figure and the awards. */
  bankedKills: number;
  bankedBossKills: number;
  bankedBombKills: number;
  /** The figure's own level, and its strength: seconds left of it, until it can work again, until the next shock. */
  mastery: number;
  superTime: number;
  superWait: number;
  zapWait: number;
  level: number;
  crystalProgress: number;
  crystalsNeeded: number;
  spawnTimer: number;
  blastTimer: number;
  orbitAngle: number;
  /** Infinity while the boss of the stage is alive. */
  nextBossAt: number;
  stage: number;
  won: boolean;
  /** A boss has fallen and the next stage has not been set up yet. */
  stageCleared: boolean;
  player: Player;
  monsters: Monster[];
  weapons: Weapon[];
  /** Unlocked weapons, which may be offered during the round. */
  available: WeaponId[];
  shots: Shot[];
  rockets: Rocket[];
  blades: Blade[];
  mines: Mine[];
  bomb: Vector | null;
  /** When the bomb of this stage appears; Infinity once it has. */
  bombAt: number;
  crystals: Crystal[];
  hostiles: Hostile[];
  /** Collected from bosses; one of them is active. */
  /** The figure played; none gives the plain astronaut without any strength of its own. */
  hero: Hero | null;
  /** Seconds of protection left, and until the shield can work again. */
  shieldTime: number;
  shieldWait: number;
  powers: PowerId[];
  power: PowerId | null;
  powerWait: Record<PowerId, number>;
  bolts: Bolt[];
  heart: Vector | null;
  /** When the heart of this stage appears; Infinity once it has. */
  heartAt: number;
  fires: Fire[];
  upgradeSteps: Partial<Record<UpgradeId, number>>;
  offered: ChoiceId[];
}

export const nextCrystalsNeeded = (previous: number): number => Math.round(previous * LEVELS.growth + LEVELS.extra);

export function createRound(seed: number, weapon: WeaponId = "shot", available: readonly WeaponId[] = ["shot"], hero: Hero | null = null): Round {
  const stats = hero ? HERO_STATS[hero] : PLAYER;
  return {
    hero,
    shieldTime: 0,
    shieldWait: 0,
    rng: createRng(seed),
    time: 0,
    kills: 0,
    bossKills: 0,
    bombKills: 0,
    bankedKills: 0,
    bankedBossKills: 0,
    bankedBombKills: 0,
    mastery: 1,
    superTime: 0,
    superWait: 0,
    zapWait: 0,
    level: 1,
    crystalProgress: 0,
    crystalsNeeded: LEVELS.firstNeed,
    spawnTimer: 0,
    blastTimer: 0,
    orbitAngle: 0,
    nextBossAt: BOSS.after,
    stage: 1,
    won: false,
    stageCleared: false,
    player: {
      x: 0,
      y: 0,
      health: stats.health,
      maxHealth: stats.health,
      speed: stats.speed,
      shotDelay: PLAYER.shotDelay,
      shotsPerVolley: PLAYER.shotsPerVolley,
      damage: PLAYER.damage * (hero === "vex" ? VEX.damage : 1),
      pierce: 0,
      orbs: 0,
      blastStep: 0,
      pickupReach: PLAYER.pickupReach,
      shield: 0,
      facing: 1,
      aim: { x: 1, y: 0 },
      slowed: 0,
    },
    monsters: [],
    // the third figure brings lightning along with its eye beams
    weapons: (hero === "vex" ? [weapon, "lightning" as const] : [weapon]).map((id) => ({ id, step: 1, timer: 0 })),
    available: [...available],
    shots: [],
    rockets: [],
    blades: [],
    mines: [],
    bomb: null,
    bombAt: STAGE_BOMB.after,
    crystals: [],
    hostiles: [],
    powers: [],
    power: null,
    powerWait: { ice: 0, slam: 0, fire: 0 },
    bolts: [],
    heart: null,
    heartAt: HEART.after,
    fires: [],
    upgradeSteps: {},
    offered: [],
  };
}
