import { WEAPON_IDS, type WeaponId } from "../game/arms";
import { HEROES, type Hero } from "../game/heroes";

export const SAVE_KEY = "swarm-zone:save";

export interface SaveData {
  version: 2;
  bestTime: number;
  soundOn: boolean;
  musicOn: boolean;
  unlocked: WeaponId[];
  hero: Hero;
}

export type Store = Pick<Storage, "getItem" | "setItem">;

const defaults = (): SaveData => ({ version: 2, bestTime: 0, soundOn: true, musicOn: true, unlocked: ["shot"], hero: "astro" });

/** Saved text is untrusted: every field is checked and falls back to its default. */
export function parseSave(text: string | null): SaveData {
  const save = defaults();
  let value: unknown;
  try {
    value = JSON.parse(text ?? "null");
  } catch {
    return save;
  }
  if (typeof value !== "object" || value === null) return save;
  const record = value as Record<string, unknown>;
  // version 1 had no list of unlocked weapons
  if (record.version !== 1 && record.version !== 2) return save;
  const { bestTime, soundOn, musicOn, unlocked } = record;
  if (Array.isArray(unlocked)) save.unlocked = WEAPON_IDS.filter((id) => id === "shot" || unlocked.includes(id));
  if (typeof bestTime === "number" && Number.isFinite(bestTime) && bestTime >= 0) save.bestTime = bestTime;
  if (typeof soundOn === "boolean") save.soundOn = soundOn;
  if (typeof musicOn === "boolean") save.musicOn = musicOn;
  save.hero = HEROES.find((hero) => hero === record.hero) ?? save.hero;
  return save;
}

export function loadSave(store: Store | null): SaveData {
  try {
    return parseSave(store?.getItem(SAVE_KEY) ?? null);
  } catch {
    return defaults();
  }
}

export function writeSave(store: Store | null, save: SaveData): void {
  try {
    store?.setItem(SAVE_KEY, JSON.stringify(save));
  } catch {
    // storage may be blocked or full; the game keeps the values in memory
  }
}
