import { LEVEL_CAP } from "../game/mastery";
import { POWER_IDS, type PowerId } from "../game/powers";
import { STAGES } from "../game/tuning";

/** `?bana=N` starts at stage N with its boss soon. Only on the development server. */
export function testStage(search: string, development: boolean): number | null {
  const stage = Number(new URLSearchParams(search).get("bana"));
  return development && Number.isInteger(stage) && stage >= 1 && stage <= STAGES.count ? stage : null;
}

/** `?niva=N` plays both figures at level N. Only on the development server. */
export function testLevel(search: string, development: boolean): number | null {
  const level = Number(new URLSearchParams(search).get("niva"));
  return development && Number.isInteger(level) && level >= 1 && level <= LEVEL_CAP ? level : null;
}

/** `?vex` plays with the third figure unlocked. Only on the development server. */
export const testVex = (search: string, development: boolean): boolean => development && new URLSearchParams(search).has("vex");

/** `?vapen` puts the flamethrower and the drone on the level-up cards. Only on the development server. */
export const testWeapons = (search: string, development: boolean): boolean => development && new URLSearchParams(search).has("vapen");

/** `?nytt` brings the bomb of the stage soon. Only on the development server. */
export const testNew = (search: string, development: boolean): boolean => development && new URLSearchParams(search).has("nytt");

/** `?kraft=is`, `slag`, `eld` or `alla` starts with that power. Only on the development server. */
export function testPowers(search: string, development: boolean): PowerId[] | null {
  const wanted = new URLSearchParams(search).get("kraft");
  if (!development || !wanted) return null;
  if (wanted === "alla") return [...POWER_IDS];
  const id = ({ is: "ice", slag: "slam", eld: "fire" } as Record<string, PowerId>)[wanted];
  return id ? [id] : null;
}

