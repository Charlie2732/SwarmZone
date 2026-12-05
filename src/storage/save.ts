import { parseCheckpoint, type Checkpoint } from "../game/checkpoint";
import { AWARD_IDS, noProgress, type Progress } from "../game/awards";
import { HEROES, type Hero } from "../game/heroes";
import { noExperience, type Experience } from "../game/mastery";

export const SAVE_KEY = "swarm-zone:save";

export interface SaveData {
  version: 2;
  bestTime: number;
  soundOn: boolean;
  musicOn: boolean;
  hero: Hero;
  xp: Experience;
  progress: Progress;
  /** A round that can be continued. */
  checkpoint: Checkpoint | null;
}

export type Store = Pick<Storage, "getItem" | "setItem">;

const defaults = (): SaveData => ({ version: 2, bestTime: 0, soundOn: true, musicOn: true, hero: "astro", xp: noExperience(), progress: noProgress(), checkpoint: null });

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
  if (record.version !== 1 && record.version !== 2) return save;
  const { bestTime, soundOn, musicOn } = record;
  if (typeof bestTime === "number" && Number.isFinite(bestTime) && bestTime >= 0) save.bestTime = bestTime;
  if (typeof soundOn === "boolean") save.soundOn = soundOn;
  if (typeof musicOn === "boolean") save.musicOn = musicOn;
  save.hero = HEROES.find((hero) => hero === record.hero) ?? save.hero;
  const xp = record.xp as Record<string, unknown> | null | undefined;
  for (const hero of HEROES) {
    const earned = xp?.[hero];
    if (typeof earned === "number" && Number.isInteger(earned) && earned >= 0) save.xp[hero] = earned;
  }
  save.progress = parseProgress(record.progress);
  if (save.hero === "vex" && !save.progress.vex) save.hero = "astro";
  save.checkpoint = parseCheckpoint(record.checkpoint);
  if (save.checkpoint?.hero === "vex" && !save.progress.vex) save.checkpoint = null;
  return save;
}

const count = (value: unknown): number => (typeof value === "number" && Number.isInteger(value) && value >= 0 ? value : 0);

function parseProgress(value: unknown): Progress {
  const record = (typeof value === "object" && value !== null ? value : {}) as Record<string, unknown>;
  const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
  return {
    awards: AWARD_IDS.filter((id) => list(record.awards).includes(id)),
    kills: count(record.kills),
    bombKills: count(record.bombKills),
    cleared3: HEROES.filter((hero) => hero !== "vex" && list(record.cleared3).includes(hero)),
    vex: record.vex === true,
  };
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
