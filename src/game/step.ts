import { moveHazards, updateWeapons } from "./arsenal";
import { updateBosses } from "./bossAttacks";
import { collectCrystals } from "./crystals";
import { updateStageBomb } from "./stageBomb";
import { updateHeart } from "./heart";
import { updateShield } from "./heroes";
import { pace, updateSuper } from "./mastery";
import type { GameEvent } from "./events";
import { moveMonsters, updateSpawning } from "./monsters";
import { movePlayer } from "./player";
import { updatePowers } from "./powers";
import type { Round, Vector, View } from "./state";
import { moveShots, updateBlast, updateOrbs } from "./weapons";

/** Advances the round by dt seconds and returns what happened. */
export function step(round: Round, move: Vector, view: View, dt: number): GameEvent[] {
  const events: GameEvent[] = [];
  round.time += dt;
  movePlayer(round.player, move, dt, pace(round));
  updateSpawning(round, view, dt, events);
  updateWeapons(round, dt, events);
  moveShots(round, dt, events);
  moveHazards(round, dt, events);
  updateBlast(round, dt, events);
  updatePowers(round, dt, events);
  updateBosses(round, dt, events);
  moveMonsters(round, view, dt, events);
  updateOrbs(round, dt, events);
  round.monsters = round.monsters.filter((m) => m.health > 0);
  round.shots = round.shots.filter((s) => s.timeLeft > 0);
  collectCrystals(round, dt, events);
  updateHeart(round, events);
  updateStageBomb(round, events);
  updateShield(round, dt);
  updateSuper(round, dt, events);
  return events;
}
