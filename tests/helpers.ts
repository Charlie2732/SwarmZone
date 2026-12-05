import { createRound, type MonsterKind, type Monster, type Round } from "../src/game/state";
import { createMonster } from "../src/game/monsters";

export const VIEW = { width: 360, height: 640 };
export const DT = 1 / 60;
export const STILL = { x: 0, y: 0 };

/** A round where nothing spawns or fires unless a test asks for it. */
export function quietRound(seed = 1): Round {
  const round = createRound(seed);
  round.spawnTimer = 1e9;
  round.weapons[0]!.timer = 1e9;
  return round;
}

export function addMonster(round: Round, kind: MonsterKind, x: number, y: number): Monster {
  const monster = createMonster(kind, x, y, round.time);
  round.monsters.push(monster);
  return monster;
}
