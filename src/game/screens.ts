import { levelDue, takeLevel } from "./crystals";
import type { GameEvent } from "./events";
import { createRound, type Round, type Vector, type View } from "./state";
import { step } from "./step";
import { INPUT_DELAY } from "./tuning";
import { applyUpgrade, offerUpgrades } from "./upgrades";

export type Screen = "title" | "play" | "pick" | "pause" | "over";

export interface Game {
  screen: Screen;
  /** Seconds since the current screen appeared. */
  screenTime: number;
  bestTime: number;
  round: Round;
}

export const createGame = (bestTime: number): Game => ({ screen: "title", screenTime: 0, bestTime, round: createRound(0) });

function show(game: Game, screen: Screen): void {
  game.screen = screen;
  game.screenTime = 0;
}

const locked = (game: Game): boolean => game.screenTime < INPUT_DELAY;

export function start(game: Game, seed: number): void {
  if (game.screen !== "title" && !(game.screen === "over" && !locked(game))) return;
  game.round = createRound(seed);
  show(game, "play");
}

export function pause(game: Game): void {
  if (game.screen === "play") show(game, "pause");
}

export function resume(game: Game): void {
  if (game.screen === "pause") show(game, "play");
}

/** Takes every level that is due until one of them has something to choose. */
function levelUp(game: Game, events: GameEvent[]): void {
  const { round } = game;
  while (levelDue(round)) {
    takeLevel(round);
    events.push({ type: "level", level: round.level });
    round.offered = offerUpgrades(round);
    if (round.offered.length) {
      show(game, "pick");
      return;
    }
    round.player.health = round.player.maxHealth;
  }
  if (game.screen !== "play") show(game, "play");
}

export function choose(game: Game, index: number): GameEvent[] {
  const id = game.round.offered[index];
  if (game.screen !== "pick" || locked(game) || !id) return [];
  applyUpgrade(game.round, id);
  game.round.offered = [];
  const events: GameEvent[] = [{ type: "upgrade", id }];
  levelUp(game, events);
  return events;
}

export function advance(game: Game, move: Vector, view: View, dt: number): GameEvent[] {
  game.screenTime += dt;
  if (game.screen !== "play") return [];
  const { round } = game;
  const events = step(round, move, view, dt);
  if (round.player.health <= 0) {
    round.player.health = 0;
    game.bestTime = Math.max(game.bestTime, round.time);
    show(game, "over");
    events.push({ type: "gameOver" });
  } else {
    levelUp(game, events);
  }
  return events;
}
