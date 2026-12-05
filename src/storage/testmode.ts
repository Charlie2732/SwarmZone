import { POWER_IDS, type PowerId } from "../game/powers";
import { STAGES } from "../game/tuning";

/** `?bana=N` starts at stage N with its boss soon. Only on the development server. */
export function testStage(search: string, development: boolean): number | null {
  const stage = Number(new URLSearchParams(search).get("bana"));
  return development && Number.isInteger(stage) && stage >= 1 && stage <= STAGES.count ? stage : null;
}

/** `?kraft=is`, `slag`, `eld` or `alla` starts with that power. Only on the development server. */
export function testPowers(search: string, development: boolean): PowerId[] | null {
  const wanted = new URLSearchParams(search).get("kraft");
  if (!development || !wanted) return null;
  if (wanted === "alla") return [...POWER_IDS];
  const id = ({ is: "ice", slag: "slam", eld: "fire" } as Record<string, PowerId>)[wanted];
  return id ? [id] : null;
}

/** `?allavapen` unlocks every weapon for trying them out. Only on the development server. */
export const wantsAllWeapons = (search: string, development: boolean): boolean =>
  development && new URLSearchParams(search).has("allavapen");
