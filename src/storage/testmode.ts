import { STAGES } from "../game/tuning";

/** `?bana=N` starts at stage N with its boss soon. Only on the development server. */
export function testStage(search: string, development: boolean): number | null {
  const stage = Number(new URLSearchParams(search).get("bana"));
  return development && Number.isInteger(stage) && stage >= 1 && stage <= STAGES.count ? stage : null;
}

/** `?allavapen` unlocks every weapon for trying them out. Only on the development server. */
export const wantsAllWeapons = (search: string, development: boolean): boolean =>
  development && new URLSearchParams(search).has("allavapen");
