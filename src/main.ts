/// <reference types="vite/client" />
import { soundFor } from "./audio/limiter";
import { createMusic } from "./audio/music";
import { songFor } from "./audio/songs";
import { createSounds } from "./audio/sounds";
import { WEAPON_IDS } from "./game/arms";
import type { GameEvent } from "./game/events";
import { advance, choose, chooseHero, createGame, lockedWeapons, pause, resume, showSplash, start, toTitle } from "./game/screens";
import { createControls } from "./input/controls";
import type { Command } from "./input/movement";
import { draw } from "./render/draw";
import { applyEvents, createEffects, shakeOffset, updateEffects } from "./render/effects";
import { viewFor } from "./render/layout";
import { createSprites } from "./render/sprites";
import { loadSave, writeSave, type Store } from "./storage/save";
import { testStage, wantsAllWeapons } from "./storage/testmode";

const canvas = document.querySelector<HTMLCanvasElement>("#game")!;
const g = canvas.getContext("2d")!;

function browserStore(): Store | null {
  try {
    return localStorage;
  } catch {
    return null;
  }
}

const allWeapons = wantsAllWeapons(location.search, import.meta.env.DEV);
const startStage = testStage(location.search, import.meta.env.DEV);
const testing = allWeapons || startStage !== null;
// while testing nothing is saved, so real progress stays as it was
const save = loadSave(browserStore());
const store = testing ? null : browserStore();
const game = createGame(save.bestTime, allWeapons ? WEAPON_IDS : save.unlocked, save.hero);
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
    const name = soundFor(event);
    if (name) sounds.play(name);
    if (event.type === "gameOver" || event.type === "unlock" || event.type === "victory") {
      save.bestTime = game.bestTime;
      save.unlocked = [...game.unlocked];
      writeSave(store, save);
    }
  }
}

const newSeed = () => Math.floor(Math.random() * 2 ** 32);

function newRoundStarted() {
  if (startStage !== null) {
    game.round.stage = startStage;
    game.round.nextBossAt = 15;
    game.round.heartAt = 5;
  }
  announceStage();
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
  } else if (command === "music") {
    save.musicOn = !save.musicOn;
    writeSave(store, save);
  } else if (command === "start") {
    start(game, newSeed());
  } else if (command === "title") {
    toTitle(game);
  } else if (command === "pause") {
    pause(game);
  } else if (command === "resume") {
    resume(game);
  } else if ("hero" in command) {
    chooseHero(game, command.hero);
    save.hero = game.hero;
    writeSave(store, save);
  } else {
    handle(choose(game, command.choose, newSeed()));
  }
  if (game.round !== previous) newRoundStarted();
  else if (wasCleared && game.screen === "play") announceStage();
  followScreen();
}

const controls = createControls(canvas, {
  screen: () => game.screen,
  view: () => view,
  cardCount: () => {
    if (game.screen === "arm") return WEAPON_IDS.length;
    return game.screen === "unlock" ? lockedWeapons(game).length : game.round.offered.length;
  },
  command: run,
  gesture: () => sounds.unlock(),
});

let shown = game.screen;
function followScreen() {
  if (game.screen === shown) return;
  shown = game.screen;
  controls.release();
}

document.addEventListener("visibilitychange", () => {
  if (!document.hidden) return;
  pause(game);
  followScreen();
  controls.release();
  sounds.suspend();
});

let last: number | null = null;
function frame(now: number) {
  // a long gap between frames must not make monsters jump
  const dt = last === null ? 0 : Math.min(0.05, Math.max(0, now - last) / 1000);
  last = now;
  if (game.screen === "play" || game.screen === "over" || game.screen === "won") updateEffects(effects, dt);
  const move = controls.movement();
  handle(advance(game, move, view, dt));
  followScreen();
  const bossAlive = game.round.monsters.some((m) => m.kind === "boss");
  music.update(save.musicOn && !document.hidden ? songFor(game.screen, bossAlive, game.round.stage) : null);
  draw(
    g,
    { game, view, effects, stick: controls.stick(), soundOn: save.soundOn, musicOn: save.musicOn, shake: shakeOffset(effects, Math.random), clock: now / 1000, moving: game.screen === "play" && Math.hypot(move.x, move.y) > 0 },
    sprites,
  );
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
