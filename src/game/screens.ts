import { addWeapon } from "./arsenal";
import { MAX_WEAPONS, WEAPON_IDS, type WeaponId } from "./arms";
import { levelDue, takeLevel } from "./crystals";
import type { GameEvent } from "./events";
import { nextPower } from "./powers";
import { HEROES, type Hero } from "./heroes";
import { createRound, type Round, type Vector, type View } from "./state";
import { step } from "./step";
import { HEART, INPUT_DELAY, INTRO, SWARM } from "./tuning";
import { applyChoice, offerUpgrades } from "./upgrades";

export type Screen = "splash" | "title" | "arm" | "play" | "pick" | "unlock" | "pause" | "cleared" | "over" | "won";

export interface Game {
  screen: Screen;
  /** Seconds since the current screen appeared. */
  screenTime: number;
  /** Seconds the title screen takes to fade in; nothing can be started before. */
  titleFade: number;
  bestTime: number;
  round: Round;
  unlocked: WeaponId[];
  lastWeapon: WeaponId;
  hero: Hero;
}

export const createGame = (bestTime: number, unlocked: readonly WeaponId[] = ["shot"], hero: Hero = "astro"): Game => ({
  hero,
  screen: "title",
  screenTime: 0,
  titleFade: 0,
  bestTime,
  round: createRound(0),
  unlocked: [...unlocked],
  lastWeapon: "shot",
});

export const lockedWeapons = (game: Game): WeaponId[] => WEAPON_IDS.filter((id) => !game.unlocked.includes(id));

function show(game: Game, screen: Screen): void {
  game.screen = screen;
  game.screenTime = 0;
}

/** What the page opens on. */
export function showSplash(game: Game): void {
  game.titleFade = INTRO.fade;
  show(game, "splash");
}

export function chooseHero(game: Game, index: number): void {
  const hero = HEROES[index];
  if (hero && game.screen === "title" && game.screenTime >= game.titleFade) game.hero = hero;
}

/** Back from a result screen, to change figure. */
export function toTitle(game: Game): void {
  if ((game.screen !== "over" && game.screen !== "won") || locked(game)) return;
  // a second tap on the same spot must not start a round
  game.titleFade = INPUT_DELAY;
  show(game, "title");
}

const locked = (game: Game): boolean => game.screenTime < INPUT_DELAY;

function newRound(game: Game, weapon: WeaponId, seed: number): void {
  game.lastWeapon = weapon;
  game.round = createRound(seed, weapon, game.unlocked, game.hero);
  show(game, "play");
}

/** From the title or result screen, or confirming the marked weapon. */
export function start(game: Game, seed: number): void {
  if (game.screen === "title" ? game.screenTime < game.titleFade : locked(game)) return;
  if (game.screen === "arm") newRound(game, game.lastWeapon, seed);
  // levels earned from the cleared field follow on the first step
  else if (game.screen === "cleared") show(game, "play");
  else if (game.screen === "title" || game.screen === "over" || game.screen === "won") {
    if (game.unlocked.length > 1) show(game, "arm");
    else newRound(game, "shot", seed);
  }
}

/** Switches boss weapon during play. */
export function swap(game: Game): void {
  if (game.screen === "play") nextPower(game.round);
}

/** Chooses the boss weapon for the next stage. */
export function pickPower(game: Game, index: number): void {
  const id = game.round.powers[index];
  if (id && game.screen === "cleared" && !locked(game)) game.round.power = id;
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

/** Empties the field for the next stage. Whatever crystals lay there are the player's. */
function clearField(round: Round): void {
  for (const crystal of round.crystals) round.crystalProgress += crystal.value;
  round.crystals = [];
  round.monsters = [];
  round.shots = [];
  round.rockets = [];
  round.blades = [];
  round.mines = [];
  round.hostiles = [];
  round.fires = [];
  round.bolts = [];
  round.heart = null;
  round.heartAt = round.time + HEART.after;
  round.player.slowed = 0;
  round.shieldTime = 0;
  round.spawnTimer = SWARM.firstInterval;
  round.stageCleared = false;
}

/** After a step or an unlock: pending unlocks first, then a cleared stage, then levels. */
function reward(game: Game, events: GameEvent[]): void {
  if (game.round.pendingUnlocks > 0 && lockedWeapons(game).length) {
    show(game, "unlock");
    return;
  }
  game.round.pendingUnlocks = 0;
  if (game.round.won) {
    game.bestTime = Math.max(game.bestTime, game.round.time);
    show(game, "won");
    return;
  }
  if (game.round.stageCleared) {
    clearField(game.round);
    show(game, "cleared");
    return;
  }
  levelUp(game, events);
}

function unlock(game: Game, index: number): GameEvent[] {
  const id = lockedWeapons(game)[index];
  if (!id) return [];
  const { round } = game;
  game.unlocked.push(id);
  round.available.push(id);
  if (round.weapons.length < MAX_WEAPONS) addWeapon(round, id);
  round.pendingUnlocks--;
  const events: GameEvent[] = [{ type: "unlock", id }];
  reward(game, events);
  return events;
}

/** A card or number key: a starting weapon, an unlock or a level-up choice. */
export function choose(game: Game, index: number, seed = 0): GameEvent[] {
  if (locked(game)) return [];
  if (game.screen === "arm") {
    const weapon = WEAPON_IDS[index];
    if (weapon && game.unlocked.includes(weapon)) newRound(game, weapon, seed);
    return [];
  }
  if (game.screen === "unlock") return unlock(game, index);
  const id = game.round.offered[index];
  if (game.screen !== "pick" || !id) return [];
  applyChoice(game.round, id);
  game.round.offered = [];
  const events: GameEvent[] = [{ type: "upgrade", id }];
  levelUp(game, events);
  return events;
}

export function advance(game: Game, move: Vector, view: View, dt: number): GameEvent[] {
  game.screenTime += dt;
  // a hair of slack so that adding up many small steps cannot add a frame
  if (game.screen === "splash" && game.screenTime >= INTRO.splash - 1e-9) show(game, "title");
  if (game.screen !== "play") return [];
  const { round } = game;
  const events = step(round, move, view, dt);
  if (round.player.health <= 0) {
    round.player.health = 0;
    game.bestTime = Math.max(game.bestTime, round.time);
    show(game, "over");
    events.push({ type: "gameOver" });
  } else {
    reward(game, events);
  }
  return events;
}
