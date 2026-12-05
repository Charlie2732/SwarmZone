/**
 * The round exactly as it stands, so that it can be taken up again after the page is closed. Nothing is
 * handed back: health, monsters, the boss, hearts, bombs and offered cards are as they were left.
 * Only the player's own shots, rockets, blades and mines in the air are let go.
 */
import { MAX_WEAPON_STEP, MAX_WEAPONS, WEAPON_IDS } from "./arms";
import { HEROES } from "./heroes";
import { LEVEL_CAP } from "./mastery";
import { POWER_IDS } from "./powers";
import { createRound, type Round } from "./state";
import { CRYSTALS, STAGES } from "./tuning";
import { UPGRADES, type ChoiceId } from "./upgrades";

const KEPT = [
  "hero", "stage", "time", "kills", "bossKills", "bombKills", "bankedKills", "bankedBossKills", "bankedBombKills",
  "level", "crystalProgress", "crystalsNeeded", "mastery", "superTime", "superWait", "zapWait", "shieldTime", "shieldWait",
  "spawnTimer", "blastTimer", "orbitAngle", "nextBossAt", "heartAt", "bombAt", "heart", "bomb", "rng", "player",
  "weapons", "upgradeSteps", "offered", "powers", "power", "powerWait", "monsters", "hostiles", "fires", "crystals",
] as const;

export type Checkpoint = Pick<Round, (typeof KEPT)[number]> & { hero: NonNullable<Round["hero"]> };

export function takeCheckpoint(round: Round): Checkpoint | null {
  if (!round.hero) return null;
  return structuredClone(Object.fromEntries(KEPT.map((key) => [key, round[key]]))) as Checkpoint;
}

export function restore(saved: Checkpoint): Round {
  const round = createRound(0, "shot", WEAPON_IDS, saved.hero);
  return Object.assign(round, structuredClone(saved));
}

// Saved text is untrusted. A check returns the value as it should be, or refuses.
const BAD = Symbol("bad");
type Check = (value: unknown) => unknown;

const where = (test: (v: unknown) => boolean): Check => (v) => (test(v) ? v : BAD);
const finite = where((v) => typeof v === "number" && Number.isFinite(v));
const atLeast = (least: number) => where((v) => typeof v === "number" && Number.isFinite(v) && v >= least);
const above = (least: number) => where((v) => typeof v === "number" && Number.isFinite(v) && v > least);
const whole = (least: number, most = Number.MAX_SAFE_INTEGER) => where((v) => Number.isInteger(v) && (v as number) >= least && (v as number) <= most);
const oneOf = (...allowed: readonly unknown[]) => where((v) => allowed.includes(v));
const orNone = (check: Check): Check => (v) => (v === null ? null : check(v));
/** A moment that may never come; text writes that as nothing. */
const moment: Check = (v) => (v === null ? Infinity : atLeast(0)(v));
const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

const shape = (checks: Record<string, Check>): Check => (v) => {
  if (!isObject(v)) return BAD;
  const result: Record<string, unknown> = {};
  for (const [key, check] of Object.entries(checks)) {
    const value = check(v[key]);
    if (value === BAD) return BAD;
    result[key] = value;
  }
  return result;
};

const list = (check: Check, most: number, least = 0): Check => (v) => {
  if (!Array.isArray(v) || v.length < least || v.length > most) return BAD;
  const result = v.map(check);
  return result.includes(BAD) ? BAD : result;
};

const steps: Check = (v) => {
  if (!isObject(v)) return BAD;
  const fine = Object.entries(v).every(([key, step]) => {
    const upgrade = UPGRADES.find((u) => u.id === key);
    return upgrade && whole(0, upgrade.maxStep)(step) !== BAD;
  });
  return fine ? { ...v } : BAD;
};

const point = { x: finite, y: finite };
const choices: ChoiceId[] = [...UPGRADES.map((u) => u.id), ...WEAPON_IDS.map((id) => `weapon:${id}` as const)];

const monster = shape({
  ...point,
  kind: oneOf("blob", "bat", "tank", "boss"),
  tier: whole(0, 2),
  health: finite, maxHealth: above(0), speed: atLeast(0), radius: above(0), contactDamage: atLeast(0), crystalValue: atLeast(0),
  frozen: finite, burning: finite, burnWait: finite, burnDamage: finite, weakFlash: finite, orbCooldown: finite, flash: finite,
  attack: orNone(shape({ phase: oneOf("wait", "warn", "charge"), timer: finite, index: whole(0), aim: shape(point), trailTimer: finite })),
});

const checkpoint = shape({
  hero: oneOf(...HEROES),
  stage: whole(1, STAGES.count),
  time: atLeast(0), kills: whole(0), bossKills: whole(0), bombKills: whole(0),
  bankedKills: whole(0), bankedBossKills: whole(0), bankedBombKills: whole(0),
  level: whole(1), crystalProgress: atLeast(0), crystalsNeeded: above(0), mastery: whole(1, LEVEL_CAP),
  superTime: finite, superWait: finite, zapWait: finite, shieldTime: finite, shieldWait: finite,
  spawnTimer: finite, blastTimer: finite, orbitAngle: finite,
  nextBossAt: moment, heartAt: moment, bombAt: moment,
  heart: orNone(shape(point)), bomb: orNone(shape(point)),
  rng: shape({ state: whole(0) }),
  player: shape({
    ...point,
    health: above(0), maxHealth: above(0), speed: above(0), shotDelay: above(0), shotsPerVolley: whole(1), damage: above(0),
    pierce: whole(0), orbs: whole(0), blastStep: whole(0), pickupReach: above(0), shield: whole(0),
    facing: oneOf(1, -1), slowed: finite, aim: shape(point),
  }),
  weapons: list(shape({ id: oneOf(...WEAPON_IDS), step: whole(1, MAX_WEAPON_STEP), timer: finite }), MAX_WEAPONS, 1),
  upgradeSteps: steps,
  offered: list(oneOf(...choices), 3),
  powers: list(oneOf(...POWER_IDS), POWER_IDS.length),
  power: orNone(oneOf(...POWER_IDS)),
  powerWait: shape({ ice: finite, slam: finite, fire: finite }),
  monsters: list(monster, 600),
  hostiles: list(shape({ ...point, vx: finite, vy: finite, life: finite, damage: atLeast(0), kind: oneOf("ring", "frost", "spit") }), 600),
  fires: list(shape({ ...point, life: finite, damage: atLeast(0) }), 600),
  crystals: list(shape({ ...point, value: atLeast(0), pulled: oneOf(true, false), age: finite }), CRYSTALS.max * 2),
});

/** A saved round with anything wrong in it is dropped whole. */
export function parseCheckpoint(value: unknown): Checkpoint | null {
  const result = checkpoint(value) as Checkpoint | typeof BAD;
  if (result === BAD || result.bankedKills > result.kills || result.bankedBossKills > result.bossKills || result.bankedBombKills > result.bombKills) return null;
  return result.power === null || result.powers.includes(result.power) ? result : null;
}
