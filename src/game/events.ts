import type { AwardId } from "./awards";
import type { MonsterKind } from "./state";
import type { ChoiceId } from "./upgrades";

interface Point {
  x: number;
  y: number;
}

/** What happened during a step. Sound and effects read these and never change the round. */
export type GameEvent =
  | ({ type: "shot" } & Point)
  | ({ type: "hit"; kind: MonsterKind } & Point)
  | ({ type: "kill"; kind: MonsterKind; tier: number } & Point)
  | { type: "crystal"; value: number }
  | { type: "damaged"; amount: number }
  | { type: "level"; level: number }
  | { type: "upgrade"; id: ChoiceId }
  | ({ type: "rocket" } & Point)
  | ({ type: "explosion"; radius: number } & Point)
  | ({ type: "laser"; toX: number; toY: number; width: number } & Point)
  | { type: "lightning"; points: Point[] }
  | ({ type: "saw" } & Point)
  | ({ type: "mine" } & Point)
  /** A puff of the flamethrower, and a shot of a drone. */
  | ({ type: "torch"; angle: number; range: number; spread: number } & Point)
  | ({ type: "zap"; toX: number; toY: number } & Point)
  | { type: "bombPlaced" }
  | { type: "detonated" }
  | ({ type: "blast"; radius: number; slam?: true } & Point)
  | ({ type: "bossArrived" } & Point)
  | ({ type: "bossDefeated" } & Point)
  | { type: "stage"; stage: number }
  | { type: "victory" }
  /** A boss is about to attack, and then does. */
  | { type: "windup" }
  | { type: "volley" }
  | { type: "heart" }
  | { type: "healed" }
  | { type: "ice" }
  | { type: "flame" }
  | { type: "shield" }
  | { type: "super" }
  /** The third figure takes health from a monster it killed. */
  | ({ type: "leech"; toX: number; toY: number } & Point)
  | { type: "award"; id: AwardId }
  /** The third figure can now be played. */
  | { type: "unlocked" }
  | { type: "gameOver" };
