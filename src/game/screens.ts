import { WEAPON_IDS } from "./arms";
import { restore, takeCheckpoint, type Checkpoint } from "./checkpoint";
import { checkAwards, noProgress, noteCleared, type Progress } from "./awards";
import { levelDue, takeLevel } from "./crystals";
import type { GameEvent } from "./events";
import { GUIDE } from "./guide";
import { applyMastery, levelOf, noExperience, xpFor, type Experience } from "./mastery";
import { nextPower } from "./powers";
import { HEROES, type Hero } from "./heroes";
import { createRound, type Round, type Vector, type View } from "./state";
import { step } from "./step";
import { HEART, INPUT_DELAY, INTRO, REVEAL, STAGE_BOMB, STAGES, SWARM } from "./tuning";
import { applyChoice, offerUpgrades } from "./upgrades";

export type Screen = "splash" | "title" | "guide" | "awards" | "play" | "pick" | "pause" | "cleared" | "over" | "won" | "unlock";

export interface Game {
  screen: Screen;
  /** Seconds since the current screen appeared. */
  screenTime: number;
  /** Seconds the title screen takes to fade in; nothing can be started before. */
  titleFade: number;
  bestTime: number;
  round: Round;
  hero: Hero;
  /** The page of the guide being read. */
  page: number;
  xp: Experience;
  /** Experience the last round gave, and the level held before it. */
  gained: number;
  levelBefore: number;
  progress: Progress;
  /** The third figure was unlocked in this round. */
  unlockedNow: boolean;
  /** The round that can be taken up again, kept since its latest cleared stage. */
  checkpoint: Checkpoint | null;
}

export const createGame = (bestTime: number, hero: Hero = "astro", xp: Experience = noExperience(), progress: Progress = noProgress(), checkpoint: Checkpoint | null = null): Game => ({
  checkpoint: checkpoint?.hero === "vex" && !progress.vex ? null : checkpoint,
  hero: hero === "vex" && !progress.vex ? "astro" : hero,
  progress: { ...progress, awards: [...progress.awards], cleared3: [...progress.cleared3] },
  unlockedNow: false,
  page: 0,
  xp: { ...xp },
  gained: 0,
  levelBefore: 1,
  screen: "title",
  screenTime: 0,
  titleFade: 0,
  bestTime,
  round: createRound(0),
});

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
  if (hero && (hero !== "vex" || game.progress.vex) && game.screen === "title" && game.screenTime >= game.titleFade) game.hero = hero;
}

/** The figure beside the chosen one, for the arrow keys. */
export const turnHero = (game: Game, by: number): void => chooseHero(game, HEROES.indexOf(game.hero) + by);

/** Back from a result screen, to change figure. */
export function toTitle(game: Game): void {
  if (revealFirst(game)) return;
  if (!["over", "won", "guide", "awards", "unlock"].includes(game.screen) || locked(game)) return;
  // a second tap on the same spot must not start a round
  game.titleFade = INPUT_DELAY;
  show(game, "title");
}

export function openGuide(game: Game): void {
  if (game.screen !== "title" || game.screenTime < game.titleFade) return;
  game.page = 0;
  show(game, "guide");
}

export function openAwards(game: Game): void {
  if (game.screen === "title" && game.screenTime >= game.titleFade) show(game, "awards");
}

export function turnPage(game: Game, by: number): void {
  if (game.screen === "guide" && !locked(game)) game.page = Math.min(GUIDE.length - 1, Math.max(0, game.page + by));
}

const locked = (game: Game): boolean => game.screenTime < (game.screen === "unlock" ? REVEAL : INPUT_DELAY);

/** Leaving the victory that unlocked the third figure goes by way of showing it. */
function revealFirst(game: Game): boolean {
  if (game.screen !== "won" || !game.unlockedNow || locked(game)) return false;
  show(game, "unlock");
  return true;
}

function newRound(game: Game, seed: number): void {
  game.unlockedNow = false;
  game.checkpoint = null;
  // every weapon can turn up from the crystals
  game.round = createRound(seed, "shot", WEAPON_IDS, game.hero);
  const level = levelOf(game.xp[game.hero]);
  applyMastery(game.round, level);
  show(game, "play");
  if (level >= 5) {
    // a card for free before the first monster
    game.round.offered = offerUpgrades(game.round);
    if (game.round.offered.length) show(game, "pick");
  }
}

/** Gives the figure and the awards what the round has earned since the last time. */
function bank(game: Game): void {
  const { round, progress } = game;
  const earned = xpFor(round) - xpFor({ ...round, kills: round.bankedKills, bossKills: round.bankedBossKills });
  if (round.hero) game.xp[round.hero] += earned;
  progress.kills += round.kills - round.bankedKills;
  progress.bombKills += round.bombKills - round.bankedBombKills;
  round.bankedKills = round.kills;
  round.bankedBossKills = round.bossKills;
  round.bankedBombKills = round.bombKills;
}

/** The round is over: keeps the best time and gives the figure its experience. */
function finish(game: Game, screen: "over" | "won", events: GameEvent[]): void {
  const { round, progress } = game;
  const { hero } = round;
  game.bestTime = Math.max(game.bestTime, game.round.time);
  game.gained = xpFor(game.round);
  // the level held when the round began, before any of its stages gave experience
  if (hero) game.levelBefore = levelOf(game.xp[hero] - xpFor({ ...round, kills: round.bankedKills, bossKills: round.bankedBossKills }));
  bank(game);
  game.checkpoint = null;
  checkAwards(progress, round, progress.kills, progress.bombKills, game.xp, events);
  show(game, screen);
}

/** From the title or result screen, or on from a cleared stage. */
export function start(game: Game, seed: number): void {
  if (game.screen === "title" ? game.screenTime < game.titleFade : locked(game)) return;
  if (revealFirst(game)) return;
  if (game.screen === "unlock") {
    game.hero = "vex";
    newRound(game, seed);
    return;
  }
  // levels earned from the cleared field follow on the first step
  if (game.screen === "cleared") {
    // with the power chosen on the way
    game.checkpoint = takeCheckpoint(game.round);
    show(game, "play");
  } else if (game.screen === "title" && game.checkpoint) {
    game.hero = game.checkpoint.hero;
    game.round = restore(game.checkpoint);
    game.unlockedNow = false;
    // a moment to get ready, or the cards that were waiting
    show(game, game.round.offered.length ? "pick" : "pause");
  } else if (game.screen === "title" || game.screen === "over" || game.screen === "won") newRound(game, seed);
}

/** A new round from the title, leaving the saved one behind. */
export function startNew(game: Game, seed: number): void {
  if (game.screen !== "title" || game.screenTime < game.titleFade) return;
  if (game.checkpoint) {
    // what the round left behind had earned is not lost
    game.round = restore(game.checkpoint);
    bank(game);
  }
  newRound(game, seed);
}

/** Writes down the round as it stands, if one is going on. */
export function snapshot(game: Game): void {
  if (["play", "pick", "pause", "cleared"].includes(game.screen)) game.checkpoint = takeCheckpoint(game.round);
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
  round.bomb = null;
  round.bombAt = round.time + STAGE_BOMB.after;
  round.hostiles = [];
  round.fires = [];
  round.bolts = [];
  round.heart = null;
  round.heartAt = round.time + HEART.after;
  round.player.slowed = 0;
  round.shieldTime = 0;
  round.superTime = 0;
  round.spawnTimer = SWARM.firstInterval;
  round.stageCleared = false;
}

/** Awards earned while the round goes on. */
function award(game: Game, events: GameEvent[]): void {
  const { round, progress } = game;
  checkAwards(progress, round, progress.kills + round.kills - round.bankedKills, progress.bombKills + round.bombKills - round.bankedBombKills, game.xp, events);
}

function cleared(game: Game, stage: number, events: GameEvent[]): void {
  if (noteCleared(game.progress, stage, game.round.hero, events)) game.unlockedNow = true;
}

/** After a step: victory first, then a cleared stage, then levels. */
function reward(game: Game, events: GameEvent[]): void {
  if (game.round.won) {
    cleared(game, STAGES.count, events);
    finish(game, "won", events);
    return;
  }
  if (game.round.stageCleared) {
    cleared(game, game.round.stage - 1, events);
    award(game, events);
    clearField(game.round);
    bank(game);
    game.checkpoint = takeCheckpoint(game.round);
    show(game, "cleared");
    return;
  }
  award(game, events);
  levelUp(game, events);
}

/** A card or number key: a level-up choice. */
export function choose(game: Game, index: number): GameEvent[] {
  if (locked(game)) return [];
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
    events.push({ type: "gameOver" });
    finish(game, "over", events);
  } else {
    reward(game, events);
  }
  return events;
}
