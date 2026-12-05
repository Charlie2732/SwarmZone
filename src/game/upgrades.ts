import { addWeapon } from "./arsenal";
import { ARMS, MAX_WEAPONS, MAX_WEAPON_STEP, WEAPON_IDS, type WeaponId } from "./arms";
import { random } from "./random";
import type { Player, Round } from "./state";

export type UpgradeId = "rate" | "multi" | "power" | "pierce" | "orbit" | "nova" | "speed" | "magnet" | "heart" | "shield";

/** Something that can be picked at a new level: an upgrade, or a weapon or a step for it. */
export type ChoiceId = UpgradeId | `weapon:${WeaponId}`;

export type UpgradeColour = "gold" | "coral" | "teal" | "violet" | "pink" | "blue" | "green";

export interface Upgrade {
  id: UpgradeId;
  name: string;
  text: string;
  colour: UpgradeColour;
  maxStep: number;
  apply(player: Player): void;
}

export const UPGRADES: readonly Upgrade[] = [
  { id: "rate", name: "SNABBARE SKOTT", text: "Alla vapen går snabbare", colour: "gold", maxStep: 6, apply: (p) => { p.shotDelay *= 0.82; } },
  { id: "multi", name: "FLER SKOTT", text: "Ett skott till per gång", colour: "gold", maxStep: 5, apply: (p) => { p.shotsPerVolley++; } },
  { id: "power", name: "STARKARE SKOTT", text: "Alla vapen gör mer skada", colour: "coral", maxStep: 6, apply: (p) => { p.damage += 0.5; } },
  { id: "pierce", name: "GENOMSKOTT", text: "Skotten går igenom", colour: "coral", maxStep: 4, apply: (p) => { p.pierce++; } },
  { id: "orbit", name: "SKÖLDRING", text: "Ett klot snurrar runt dig", colour: "teal", maxStep: 6, apply: (p) => { p.orbs++; } },
  { id: "nova", name: "STÖTVÅG", text: "Smäller till allt nära", colour: "violet", maxStep: 4, apply: (p) => { p.blastStep++; } },
  { id: "speed", name: "RAKETSKOR", text: "Du springer fortare", colour: "pink", maxStep: 4, apply: (p) => { p.speed *= 1.13; } },
  { id: "magnet", name: "MAGNET", text: "Drar in kristaller", colour: "blue", maxStep: 4, apply: (p) => { p.pickupReach *= 1.5; } },
  { id: "heart", name: "EXTRA LIV", text: "Mer liv och fullt läkt", colour: "green", maxStep: 5, apply: (p) => { p.maxHealth += 25; p.health = p.maxHealth; } },
  { id: "shield", name: "KRAFTSKÖLD", text: "Stoppar en träff då och då", colour: "blue", maxStep: 3, apply: (p) => { p.shield++; } },
];

export const upgradeById = (id: UpgradeId): Upgrade => UPGRADES.find((u) => u.id === id)!;

const weaponOf = (id: ChoiceId): WeaponId | null => (id.startsWith("weapon:") ? (id.slice(7) as WeaponId) : null);

const owned = (round: Round, id: WeaponId) => round.weapons.find((w) => w.id === id);

function upgradeOpen(round: Round, u: Upgrade): boolean {
  if ((u.id === "multi" || u.id === "pierce") && !owned(round, "shot")) return false;
  return (round.upgradeSteps[u.id] ?? 0) < u.maxStep;
}

function weaponOpen(round: Round, id: WeaponId): boolean {
  const weapon = owned(round, id);
  if (weapon) return weapon.step < MAX_WEAPON_STEP;
  return round.available.includes(id) && round.weapons.length < MAX_WEAPONS;
}

export function offerUpgrades(round: Round): ChoiceId[] {
  const pool: ChoiceId[] = [
    ...UPGRADES.filter((u) => upgradeOpen(round, u)).map((u) => u.id),
    ...WEAPON_IDS.filter((id) => weaponOpen(round, id)).map((id) => `weapon:${id}` as const),
  ];
  const offered: ChoiceId[] = [];
  while (offered.length < 3 && pool.length) {
    offered.push(...pool.splice(Math.floor(random(round.rng) * pool.length), 1));
  }
  return offered;
}

export function applyUpgrade(round: Round, id: UpgradeId): void {
  upgradeById(id).apply(round.player);
  round.upgradeSteps[id] = (round.upgradeSteps[id] ?? 0) + 1;
}

export function applyChoice(round: Round, id: ChoiceId): void {
  const weaponId = weaponOf(id);
  if (!weaponId) {
    applyUpgrade(round, id as UpgradeId);
    return;
  }
  const weapon = owned(round, weaponId);
  if (weapon) weapon.step++;
  else addWeapon(round, weaponId);
}

/** What a level-up card shows. */
export function describeChoice(round: Round, id: ChoiceId): { name: string; text: string; colour: UpgradeColour; tag: string } {
  const weaponId = weaponOf(id);
  if (!weaponId) {
    const u = upgradeById(id as UpgradeId);
    const step = round.upgradeSteps[u.id] ?? 0;
    return { name: u.name, text: u.text, colour: u.colour, tag: step ? `steg ${step + 1}` : "NY" };
  }
  const { name, text, stepText, colour } = ARMS[weaponId];
  const weapon = owned(round, weaponId);
  return weapon ? { name, text: stepText, colour, tag: `steg ${weapon.step + 1}` } : { name, text, colour, tag: "NYTT VAPEN" };
}
