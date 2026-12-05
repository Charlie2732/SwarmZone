/** All balance numbers in one place. Starting values come from prototype/index.html. */
export const PLAYER = { health: 100, speed: 95, shotDelay: 0.7, shotsPerVolley: 1, damage: 0.75, pickupReach: 45 };

export const LEVELS = { firstNeed: 5, growth: 1.1, extra: 3 };

export const MONSTERS = {
  blob: { health: 1.6, speed: 34, radius: 11, contactDamage: 12, crystalValue: 1, pushBack: 4 },
  bat: { health: 1, speed: 62, radius: 11, contactDamage: 9, crystalValue: 1, pushBack: 5 },
  tank: { health: 6, speed: 25, radius: 15, contactDamage: 20, crystalValue: 3, pushBack: 2 },
  boss: { health: 35, speed: 30, radius: 34, contactDamage: 18, crystalValue: 30, pushBack: 0 },
};

export const SWARM = {
  firstInterval: 1.15,
  shortestInterval: 0.18,
  intervalShrinkTime: 210,
  batFrom: 30,
  tankFrom: 75,
  tankShare: 0.14,
  healthGrowthTime: 150,
  speedGrowthTime: 360,
  contactFactor: 3,
  spawnMargin: 30,
};

/** Ordinary monsters born after these times show it in a new colour. */
export const TIERS_FROM = [90, 180];

/** The crowd grows with the stage. The delay between arrivals is multiplied by a factor that falls
 * evenly from the first stage to the last. */
export const CROWD = {
  delayFirstStage: 2.1,
  delayLastStage: 0.93,
  roomFirstStage: 38,
  roomPerStage: 12,
  mostRoom: 146,
  batShareFirstStage: 0.2,
  batSharePerStage: 0.05,
  mostBats: 0.45,
};

export type AttackName = "charge" | "frost" | "ring" | "spit" | "slam" | "summon";

/** What the boss of each stage does, in turn. trail: it also leaves fire behind. */
export const BOSS_ATTACKS: { attacks: AttackName[]; trail: boolean }[] = [
  { attacks: [], trail: false },
  { attacks: ["charge"], trail: false },
  { attacks: ["frost"], trail: false },
  { attacks: ["ring"], trail: false },
  { attacks: ["spit", "charge"], trail: false },
  { attacks: ["slam"], trail: false },
  { attacks: ["summon", "spit"], trail: false },
  { attacks: ["ring", "charge"], trail: true },
  { attacks: ["charge", "frost", "ring"], trail: false },
  { attacks: ["summon", "ring", "charge", "slam"], trail: true },
];

export const ATTACKS = {
  /** A boss only starts an attack when this close, so that the warning can be seen. */
  reach: 300,
  firstWait: 3,
  wait: 4.5,
  waitLessPerStage: 0.25,
  shortestWait: 2.5,
  damagePerStage: 0.12,
  shotLife: 4,
  shotReach: 13,
  charge: { warning: 0.9, speed: 240, time: 0.7 },
  frost: { warning: 0.8, count: 5, spread: 0.28, speed: 115, damage: 6, slowTime: 2, slowTo: 0.55 },
  ring: { warning: 0.8, count: 12, speed: 90, damage: 8 },
  spit: { warning: 0.7, count: 3, spread: 0.22, speed: 150, damage: 9 },
  slam: { warning: 1.2, radius: 115, damage: 22 },
  summon: { warning: 0.9, count: 6, distance: 55 },
  fire: { every: 0.45, life: 6, radius: 17, damage: 20 },
};

/** What sets the figures apart: he stands more, she is faster. */
export const HERO_STATS = {
  astro: { health: 120, speed: 120 },
  nova: { health: 100, speed: 140 },
  vex: { health: 150, speed: 150 },
};

const STAGE_COUNT = 10;

/** The third figure: the stage that unlocks it, how much harder it hits, the health it takes from
 * the monsters it kills, and the roar of its highest level. */
export const VEX = { unlockStage: STAGE_COUNT, damage: 1.3, healEvery: 8, heal: 3, roar: { radius: 170, push: 120, damage: 3, time: 0.6 } };

/** What the awards ask for. */
export const AWARD_GOALS = { kills: 500, half: 5, bombKills: 20, level: 5, duo: 3, seconds: 600 };

/** The shield card: seconds of protection once a hit is stopped, and seconds until the next. */
export const SHIELD = { active: 1.5, recharge: 15, lessPerStep: 3 };

/** Levels kept by a figure: experience earned, rewards, and the strength of the highest level. */
export const MASTERY = {
  perKill: 1, perBoss: 50, step: 40,
  health: 5, speed: 0.05,
  superTime: 4, superRecharge: 35, rush: 1.7, zapReach: 45, zapEvery: 0.3, zapDamage: 2,
};

/** The bomb of a stage: seconds into it, how it lies, how far it reaches and what it takes of a boss. */
export const STAGE_BOMB = { after: 75, distance: 170, reach: 24, radius: 260, bossShare: 0.1 };

/** Seconds into a stage, how far off it appears, how close to pick up, share of full health. */
export const HEART = { after: 40, distance: 130, reach: 22, heals: 0.5 };

/** Weapons taken from bosses. Damage is at the starting strength of the astronaut. */
export const POWERS = {
  ice: { fromStage: 3, delay: 2, range: 280, speed: 240, life: 1.3, count: 3, spread: 0.3, reach: 7, damage: 1, freeze: 1.8 },
  slam: { fromStage: 6, delay: 4.5, trigger: 90, radius: 135, push: 60, damage: 2.5 },
  fire: { fromStage: 8, delay: 1.3, range: 280, speed: 220, life: 1.4, count: 2, spread: 0.22, reach: 9, damage: 1, burn: 2.6, every: 0.4, burnDamage: 0.55 },
};

/** The boss of a stage takes extra damage from one of them. Only powers owned by then are of use. */
export const WEAKNESS: Partial<Record<number, "ice" | "slam" | "fire">> = { 8: "ice", 9: "fire" };
export const WEAK_FACTOR = 2;

/** Ten stages, each ended by a boss that is stronger than the one before. */
export const STAGES = { count: STAGE_COUNT, healthPerStage: 0.8, damagePerStage: 0.2, speedPerStage: 0.07 };

export const BOSS = { after: 90, crystals: 15, crystalValue: 2, spread: 60, heal: 40 };

export const SHOT = { speed: 260, life: 1.1, range: 260, spread: 0.24, reach: 4 };

export const ORBS = { radius: 52, size: 8, turnSpeed: 2.6, baseDamage: 0.75, damageShare: 0.6, cooldown: 0.35 };

export const BLAST = { baseDelay: 5.2, delayPerStep: 0.7, baseRadius: 70, radiusPerStep: 14, baseDamage: 1.125, damagePerStep: 0.75 };

/** Base values at step one. */
export const ARSENAL = {
  stepBonus: 0.3,
  shot: { damage: 0.75, delay: 0.7 },
  rocket: { damage: 2.2, delay: 2, range: 300, speed: 150, life: 3, radius: 45, radiusPerStep: 7 },
  laser: { damage: 1.5, delay: 1.8, range: 300, width: 6, widthPerStep: 2 },
  lightning: { damage: 1.2, delay: 1.5, range: 240, jumps: 2, jumpRange: 100 },
  saw: { damage: 1.2, delay: 2.4, range: 220, speed: 220, outTime: 0.6, reach: 12 },
  flame: { damage: 0.18, delay: 0.12, range: 150, rangePerStep: 15, spread: 0.5, push: 6 },
  drone: { damage: 0.45, delay: 0.55, range: 190, orbit: 46, turnSpeed: 1.7 },
  mine: { damage: 2.5, delay: 2.2, delayPerStep: 0.2, armTime: 0.4, trigger: 14, radius: 50, radiusPerStep: 6, life: 20, max: 25 },
};

export const CRYSTALS = { max: 300, pullSpeed: 240, collectDistance: 12, lifetime: 10, warning: 3 };

export const FLASH_TIME = 0.08;

/** Seconds the third figure takes to step out of the dark when unlocked. */
export const REVEAL = 1.6;

/** Taps and keys are ignored this long after the upgrade and result screens appear. */
export const INPUT_DELAY = 0.5;

/** The studio splash, and the title fading in after it. */
export const INTRO = { splash: 3, fade: 1, fadeSteps: 8 };
