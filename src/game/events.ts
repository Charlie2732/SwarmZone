import type { MonsterKind } from "./state";
import type { UpgradeId } from "./upgrades";

interface Point {
  x: number;
  y: number;
}

/** What happened during a step. Sound and effects read these and never change the round. */
export type GameEvent =
  | ({ type: "shot" } & Point)
  | ({ type: "hit"; kind: MonsterKind } & Point)
  | ({ type: "kill"; kind: MonsterKind } & Point)
  | { type: "crystal"; value: number }
  | { type: "damaged"; amount: number }
  | { type: "level"; level: number }
  | { type: "upgrade"; id: UpgradeId }
  | ({ type: "blast"; radius: number } & Point)
  | ({ type: "bossArrived" } & Point)
  | ({ type: "bossDefeated" } & Point)
  | { type: "gameOver" };
