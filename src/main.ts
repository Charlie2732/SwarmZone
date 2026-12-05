/// <reference types="vite/client" />
import { soundFor } from "./audio/limiter";
import { createMusic } from "./audio/music";
import { songFor } from "./audio/songs";
import { createSounds } from "./audio/sounds";
import type { GameEvent } from "./game/events";
import { noExperience, xpToReach } from "./game/mastery";
import { createMonster } from "./game/monsters";
import { advance, choose, chooseHero, createGame, openAwards, openGuide, pause, pickPower, resume, showSplash, snapshot, start, startNew, swap, toTitle, turnHero, turnPage } from "./game/screens";
import { createControls } from "./input/controls";
import type { Command } from "./input/movement";
import { draw } from "./render/draw";
import { applyEvents, createEffects, shakeOffset, updateEffects } from "./render/effects";
import { viewFor } from "./render/layout";
import { createSprites } from "./render/sprites";
import { loadSave, writeSave, type Store } from "./storage/save";
import { fullscreen } from "./ui/fullscreen";
import { testLevel, testNew, testPowers, testStage, testVex, testWeapons } from "./storage/testmode";

const canvas = document.querySelector<HTMLCanvasElement>("#game")!;
const g = canvas.getContext("2d")!;

// asked once: going full screen later must not count as being installed
const installed = matchMedia("(display-mode: standalone), (display-mode: fullscreen)").matches;
const screenSize = fullscreen(document, installed);

function browserStore(): Store | null {
  try {
    return localStorage;
  } catch {
    return null;
  }
}

const startStage = testStage(location.search, import.meta.env.DEV);
const startPowers = testPowers(location.search, import.meta.env.DEV);
const startLevel = testLevel(location.search, import.meta.env.DEV);
const tryingNew = testNew(location.search, import.meta.env.DEV);
const tryingVex = testVex(location.search, import.meta.env.DEV);
const tryingWeapons = testWeapons(location.search, import.meta.env.DEV);
const testing = tryingWeapons || startStage !== null || startPowers !== null || startLevel !== null || tryingNew || tryingVex;
// while testing nothing is saved, so real progress stays as it was
const save = loadSave(browserStore());
const store = testing ? null : browserStore();
const game = createGame(
  save.bestTime,
  tryingVex ? "vex" : save.hero,
  // the weapons are tried from the first level, without the free card of a higher one
  startLevel === null ? (tryingWeapons ? noExperience() : save.xp) : { astro: xpToReach(startLevel), nova: xpToReach(startLevel), vex: xpToReach(startLevel) },
  tryingVex ? { ...save.progress, vex: true } : save.progress,
  testing ? null : save.checkpoint,
);
showSplash(game);
const sounds = createSounds(save.soundOn);
const music = createMusic(sounds.context);
const sprites = createSprites();
let effects = createEffects();
let view = viewFor(innerWidth, innerHeight, devicePixelRatio || 1);

function resize() {
  const ratio = devicePixelRatio || 1;
  view = viewFor(innerWidth, innerHeight, ratio);
  canvas.width = Math.round(innerWidth * ratio);
  canvas.height = Math.round(innerHeight * ratio);
}
addEventListener("resize", resize);
resize();

function handle(events: GameEvent[]) {
  applyEvents(effects, events, Math.random);
  for (const event of events) {
    // the fanfare of the unlock waits until the figure is shown
    const name = event.type === "unlocked" ? null : soundFor(event);
    if (name) sounds.play(name);
  }
  // what matters is kept at once, so that closing the page neither loses nor wins anything
  if (events.some((e) => ["gameOver", "victory", "stage", "award", "unlocked", "upgrade", "level"].includes(e.type))) keep();
  else if (events.some((e) => e.type === "damaged") && sinceKept > 0.2) keep();
}

/** Seconds of play since the round was last written down. */
let sinceKept = 0;

/** Writes down how far the player has come. */
function keep() {
  sinceKept = 0;
  snapshot(game);
  save.bestTime = game.bestTime;
  save.xp = game.xp;
  save.progress = game.progress;
  save.checkpoint = game.checkpoint;
  writeSave(store, save);
}

const newSeed = () => Math.floor(Math.random() * 2 ** 32);

function newRoundStarted() {
  if (startStage !== null) {
    game.round.stage = startStage;
    game.round.nextBossAt = 15;
    game.round.heartAt = 5;
  }
  if (startPowers) tryPowers(startPowers);
  if (tryingNew) game.round.bombAt = 4;
  // health to spare while trying the new weapons
  if (tryingWeapons) game.round.player.health = game.round.player.maxHealth = 600;
  announceStage();
}

/** A tough astronaut with the powers, a crowd at once and a boss soon. */
function tryPowers(powers: NonNullable<typeof startPowers>) {
  const { round } = game;
  round.powers = [...powers];
  round.power = powers[0]!;
  // unless a stage was asked for, one whose boss the first power is good against
  round.stage = startStage ?? { ice: 8, slam: 6, fire: 9 }[powers[0]!];
  round.time = 60;
  round.nextBossAt = 75;
  round.heartAt = 65;
  round.player.health = round.player.maxHealth = 600;
  round.player.damage *= 3;
  for (let i = 0; i < 14; i++) {
    const angle = (i / 14) * Math.PI * 2;
    round.monsters.push(createMonster(i % 3 ? "blob" : "bat", Math.cos(angle) * (170 + (i % 4) * 30), Math.sin(angle) * (170 + (i % 4) * 30), 20));
  }
}

/** While trying the new weapons, those not yet taken are always among the cards. */
function putNewOnCards() {
  const { round } = game;
  const missing = (["flame", "drone"] as const).filter((id) => !round.weapons.some((w) => w.id === id)).map((id) => `weapon:${id}` as const);
  round.offered = [...missing, ...round.offered.filter((id) => !missing.includes(id as (typeof missing)[number]))].slice(0, 3);
}

/** Clears away what is left of the last stage and shows the name of this one. */
function announceStage() {
  effects = createEffects();
  applyEvents(effects, [{ type: "stage", stage: game.round.stage }], Math.random);
}

function run(command: Command) {
  const previous = game.round;
  const wasCleared = game.screen === "cleared";
  if (command === "mute") {
    save.soundOn = !save.soundOn;
    sounds.setOn(save.soundOn);
    writeSave(store, save);
  } else if (command === "fullscreen") {
    screenSize.toggle();
  } else if (command === "music") {
    save.musicOn = !save.musicOn;
    writeSave(store, save);
  } else if (command === "start" || command === "new") {
    (command === "new" ? startNew : start)(game, newSeed());
    save.hero = game.hero;
    // a new round forgets the saved one, and a stage left behind keeps the chosen power
    keep();
  } else if (command === "title") {
    toTitle(game);
  } else if (command === "guide") {
    openGuide(game);
  } else if (command === "awards") {
    openAwards(game);
  } else if (command === "pause") {
    pause(game);
  } else if (command === "resume") {
    resume(game);
  } else if (command === "swap") {
    swap(game);
  } else if ("power" in command) {
    pickPower(game, command.power);
  } else if (typeof command === "object" && "page" in command) {
    turnPage(game, command.page);
  } else if ("hero" in command || "turn" in command) {
    if ("hero" in command) chooseHero(game, command.hero);
    else turnHero(game, command.turn);
    save.hero = game.hero;
    writeSave(store, save);
  } else {
    handle(choose(game, command.choose));
  }
  if (game.round !== previous) newRoundStarted();
  else if (wasCleared && game.screen === "play") announceStage();
  followScreen();
}

const controls = createControls(canvas, {
  screen: () => game.screen,
  view: () => view,
  cardCount: () => {
    if (game.screen === "title") return game.checkpoint ? 1 : 0;
    if (game.screen === "play" || game.screen === "cleared") return game.round.powers.length;
    return game.round.offered.length;
  },
  command: run,
  gesture: () => sounds.unlock(),
});

let shown = game.screen;
function followScreen() {
  if (game.screen === shown) return;
  if (tryingWeapons && game.screen === "pick") putNewOnCards();
  shown = game.screen;
  if (shown === "pick" || shown === "pause" || shown === "cleared") keep();
  if (shown === "unlock") sounds.play("unlocked");
  controls.release();
}

document.addEventListener("visibilitychange", () => {
  if (!document.hidden) return;
  pause(game);
  followScreen();
  keep();
  controls.release();
  sounds.suspend();
});

// the last chance before the page is gone
addEventListener("pagehide", keep);

let last: number | null = null;
function frame(now: number) {
  // a long gap between frames must not make monsters jump
  const dt = last === null ? 0 : Math.min(0.05, Math.max(0, now - last) / 1000);
  last = now;
  if (game.screen === "play" || game.screen === "over" || game.screen === "won") updateEffects(effects, dt, game.screen === "play" ? game.round.player : undefined);
  const move = controls.movement();
  handle(advance(game, move, view, dt));
  if (game.screen === "play" && (sinceKept += dt) >= 1) keep();
  followScreen();
  const bossAlive = game.round.monsters.some((m) => m.kind === "boss");
  music.update(save.musicOn && !document.hidden ? songFor(game.screen, bossAlive, game.round.stage) : null);
  draw(
    g,
    { game, view, effects, stick: controls.stick(), soundOn: save.soundOn, musicOn: save.musicOn, fullscreen: screenSize.state(), shake: shakeOffset(effects, Math.random), clock: now / 1000, moving: game.screen === "play" && Math.hypot(move.x, move.y) > 0 },
    sprites,
  );
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
