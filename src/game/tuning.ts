/** All balance numbers in one place. Starting values come from prototype/index.html. */
export const PLAYER = { health: 100, speed: 95, shotDelay: 0.7, shotsPerVolley: 1, damage: 0.75, pickupReach: 45 };

export const LEVELS = { firstNeed: 5, growth: 1.15, extra: 3 };

export const MONSTERS = {
  blob: { health: 1.6, speed: 34, radius: 11, contactDamage: 12, crystalValue: 1, pushBack: 4 },
  bat: { health: 1, speed: 62, radius: 11, contactDamage: 9, crystalValue: 1, pushBack: 5 },
  tank: { health: 6, speed: 25, radius: 15, contactDamage: 20, crystalValue: 3, pushBack: 2 },
  boss: { health: 90, speed: 36, radius: 34, contactDamage: 34, crystalValue: 30, pushBack: 0 },
};

export const SWARM = {
  maxOrdinary: 170,
  firstInterval: 1.15,
  shortestInterval: 0.18,
  intervalShrinkTime: 210,
  batFrom: 30,
  batShare: 0.45,
  tankFrom: 75,
  tankShare: 0.14,
  healthGrowthTime: 110,
  speedGrowthTime: 360,
  contactFactor: 3,
  spawnMargin: 30,
};

export const BOSS = { every: 90, crystals: 15, crystalValue: 2, spread: 60, heal: 40 };

export const SHOT = { speed: 260, life: 1.1, range: 260, spread: 0.24, reach: 4 };

export const ORBS = { radius: 52, size: 8, turnSpeed: 2.6, baseDamage: 0.75, damageShare: 0.6, cooldown: 0.35 };

export const BLAST = { baseDelay: 5.2, delayPerStep: 0.7, baseRadius: 70, radiusPerStep: 14, baseDamage: 1.125, damagePerStep: 0.75 };

export const CRYSTALS = { max: 300, pullSpeed: 240, collectDistance: 12 };

export const FLASH_TIME = 0.08;

/** Taps and keys are ignored this long after the upgrade and result screens appear. */
export const INPUT_DELAY = 0.5;
