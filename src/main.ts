import { soundFor } from "./audio/limiter";
import { createSounds } from "./audio/sounds";
import type { GameEvent } from "./game/events";
import { advance, choose, createGame, pause, resume, start } from "./game/screens";
import { createControls } from "./input/controls";
import type { Command } from "./input/movement";
import { draw } from "./render/draw";
import { applyEvents, createEffects, shakeOffset, updateEffects } from "./render/effects";
import { viewFor } from "./render/layout";
import { createSprites } from "./render/sprites";
import { loadSave, writeSave, type Store } from "./storage/save";

const canvas = document.querySelector<HTMLCanvasElement>("#game")!;
const g = canvas.getContext("2d")!;

function browserStore(): Store | null {
  try {
    return localStorage;
  } catch {
    return null;
  }
}

const store = browserStore();
const save = loadSave(store);
const game = createGame(save.bestTime);
const sounds = createSounds(save.soundOn);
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
    if (event.type === "gameOver") {
      save.bestTime = game.bestTime;
      writeSave(store, save);
    }
  }
}

function run(command: Command) {
  if (command === "mute") {
    save.soundOn = !save.soundOn;
    sounds.setOn(save.soundOn);
    writeSave(store, save);
  } else if (command === "start") {
    const previous = game.round;
    start(game, Math.floor(Math.random() * 2 ** 32));
    if (game.round !== previous) effects = createEffects();
  } else if (command === "pause") {
    pause(game);
  } else if (command === "resume") {
    resume(game);
  } else {
    handle(choose(game, command.choose));
  }
  followScreen();
}

const controls = createControls(canvas, {
  screen: () => game.screen,
  view: () => view,
  cardCount: () => game.round.offered.length,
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
  if (game.screen === "play" || game.screen === "over") updateEffects(effects, dt);
  handle(advance(game, controls.movement(), view, dt));
  followScreen();
  draw(
    g,
    { game, view, effects, stick: controls.stick(), soundOn: save.soundOn, shake: shakeOffset(effects, Math.random) },
    sprites,
  );
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
