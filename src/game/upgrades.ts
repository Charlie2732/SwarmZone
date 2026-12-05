import { random } from "./random";
import type { Player, Round } from "./state";

export type UpgradeId = "rate" | "multi" | "power" | "pierce" | "orbit" | "nova" | "speed" | "magnet" | "heart";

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
  { id: "rate", name: "SNABBARE SKOTT", text: "Du skjuter oftare", colour: "gold", maxStep: 6, apply: (p) => { p.shotDelay *= 0.82; } },
  { id: "multi", name: "FLER SKOTT", text: "Ett skott till per gång", colour: "gold", maxStep: 5, apply: (p) => { p.shotsPerVolley++; } },
  { id: "power", name: "STARKARE SKOTT", text: "Mer skada", colour: "coral", maxStep: 6, apply: (p) => { p.damage += 0.5; } },
  { id: "pierce", name: "GENOMSKOTT", text: "Skotten går igenom", colour: "coral", maxStep: 4, apply: (p) => { p.pierce++; } },
  { id: "orbit", name: "SKÖLDRING", text: "Ett klot snurrar runt dig", colour: "teal", maxStep: 6, apply: (p) => { p.orbs++; } },
  { id: "nova", name: "STÖTVÅG", text: "Smäller till allt nära", colour: "violet", maxStep: 4, apply: (p) => { p.blastStep++; } },
  { id: "speed", name: "RAKETSKOR", text: "Du springer fortare", colour: "pink", maxStep: 4, apply: (p) => { p.speed *= 1.13; } },
  { id: "magnet", name: "MAGNET", text: "Drar in kristaller", colour: "blue", maxStep: 4, apply: (p) => { p.pickupReach *= 1.5; } },
  { id: "heart", name: "EXTRA LIV", text: "Mer liv och fullt läkt", colour: "green", maxStep: 5, apply: (p) => { p.maxHealth += 25; p.health = p.maxHealth; } },
];

export const upgradeById = (id: UpgradeId): Upgrade => UPGRADES.find((u) => u.id === id)!;

export function offerUpgrades(round: Round): UpgradeId[] {
  const pool = UPGRADES.filter((u) => (round.upgradeSteps[u.id] ?? 0) < u.maxStep).map((u) => u.id);
  const offered: UpgradeId[] = [];
  while (offered.length < 3 && pool.length) {
    offered.push(...pool.splice(Math.floor(random(round.rng) * pool.length), 1));
  }
  return offered;
}

export function applyUpgrade(round: Round, id: UpgradeId): void {
  upgradeById(id).apply(round.player);
  round.upgradeSteps[id] = (round.upgradeSteps[id] ?? 0) + 1;
}
