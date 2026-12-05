/** Goals kept between rounds, and the third figure they lead up to. */
import type { GameEvent } from "./events";
import type { Hero } from "./heroes";
import { levelOf, type Experience } from "./mastery";
import type { Round } from "./state";
import { AWARD_GOALS as GOAL, VEX } from "./tuning";

export const AWARD_IDS = ["first", "slayer", "half", "ice", "bomber", "veteran", "duo", "survivor"] as const;

export type AwardId = (typeof AWARD_IDS)[number];

export const AWARDS: Record<AwardId, { name: string; text: string }> = {
  first: { name: "FÖRSTA BLODET", text: "Besegra en boss" },
  slayer: { name: "SLAKTAREN", text: `Döda ${GOAL.kills} monster sammanlagt` },
  half: { name: "HALVVÄGS", text: `Klara bana ${GOAL.half}` },
  ice: { name: "ISBRYTAREN", text: "Ta en kraft från en boss" },
  bomber: { name: "BOMBEXPERTEN", text: `Spräng ${GOAL.bombKills} monster med bomber` },
  veteran: { name: "VETERANEN", text: `Nå nivå ${GOAL.level} med en figur` },
  duo: { name: "DUON", text: `Klara bana ${GOAL.duo} med Dutch och Ripley` },
  survivor: { name: "ÖVERLEVAREN", text: `Överlev ${GOAL.seconds / 60} minuter i en runda` },
};

export interface Progress {
  awards: AwardId[];
  /** Monsters killed, and blown up by bombs, in the rounds that have ended. */
  kills: number;
  bombKills: number;
  /** The first two figures that have cleared the stage of the duo. */
  cleared3: Hero[];
  vex: boolean;
}

export const noProgress = (): Progress => ({ awards: [], kills: 0, bombKills: 0, cleared3: [], vex: false });

function give(progress: Progress, id: AwardId, events: GameEvent[]): void {
  if (progress.awards.includes(id)) return;
  progress.awards.push(id);
  events.push({ type: "award", id });
}

/** A stage has just been cleared. True if that unlocked the third figure. */
export function noteCleared(progress: Progress, stage: number, hero: Hero | null, events: GameEvent[]): boolean {
  if (stage >= GOAL.half) give(progress, "half", events);
  if (stage >= GOAL.duo && (hero === "astro" || hero === "nova") && !progress.cleared3.includes(hero)) progress.cleared3.push(hero);
  if (progress.cleared3.length === 2) give(progress, "duo", events);
  if (stage < VEX.unlockStage || progress.vex) return false;
  progress.vex = true;
  events.push({ type: "unlocked" });
  return true;
}

/** Totals include the round going on, if any. */
export function checkAwards(progress: Progress, round: Round, kills: number, bombKills: number, xp: Experience, events: GameEvent[]): void {
  if (round.bossKills > 0) give(progress, "first", events);
  if (kills >= GOAL.kills) give(progress, "slayer", events);
  if (round.powers.length) give(progress, "ice", events);
  if (bombKills >= GOAL.bombKills) give(progress, "bomber", events);
  if (Object.values(xp).some((earned) => levelOf(earned) >= GOAL.level)) give(progress, "veteran", events);
  if (round.time >= GOAL.seconds) give(progress, "survivor", events);
}
