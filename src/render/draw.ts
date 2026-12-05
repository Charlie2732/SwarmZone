import type { Game } from "../game/screens";
import type { Round, Vector, View } from "../game/state";
import { ARSENAL, CRYSTALS, INPUT_DELAY, INTRO, ORBS, STAGES } from "../game/tuning";
import { describeChoice } from "../game/upgrades";
import { orbPosition } from "../game/weapons";
import { dronePositions } from "../game/arsenal";
import { POWER_NAMES, powerOfStage } from "../game/powers";
import { HERO_NAMES, HEROES, type Hero } from "../game/heroes";
import { HERO_STATS, REVEAL } from "../game/tuning";
import { GUIDE } from "../game/guide";
import { AWARD_IDS, AWARDS } from "../game/awards";
import { LEVEL_CAP, levelOf, rewardAt, statsAt, xpToReach } from "../game/mastery";
import { STICK, type Stick } from "../input/movement";
import { BOSS_COLOURS } from "./art";
import { createBackground } from "./background";
import { EFFECT, type Effects } from "./effects";
import { bombIcon, drawFlash, drawStageBomb } from "./stageBomb";
import { glow } from "./glow";
import { drawChunks, drawLights, drawMuzzle, drawPuffs, drawShadows, drawSplats, drawVignette, posture } from "./life";
import { drawFires, drawHostiles, drawWarnings } from "./hazards";
import { drawAfflictions, drawBolts, POWER_COLOURS, powerIcon } from "./powers";
import { pixels, textWidth } from "./pixelfont";
import { continueButtons, awardsButton, unlockButtons, cardRects, heroButton, heroRects, powerRects, swapButton, guideButton, guideButtons, fullscreenButton, musicButton, pauseButton, soundButton, type Rect } from "./layout";
import { COLOURS as C, type Sprites } from "./sprites";
import { frameAt, themeFor } from "./themes";

export interface Scene {
  game: Game;
  view: View & { scale: number };
  effects: Effects;
  stick: Stick | null;
  soundOn: boolean;
  musicOn: boolean;
  /** Whether the whole screen is used; null or left out where it cannot be. */
  fullscreen?: boolean | null;
  shake: Vector;
  /** Seconds since the page opened, for movement on screens where the round stands still. */
  clock: number;
  moving: boolean;
}

type G = CanvasRenderingContext2D;

const clock = (t: number) => `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(Math.floor(t % 60)).padStart(2, "0")}`;

function text(g: G, value: string, x: number, y: number, size: number, colour: string, align: CanvasTextAlign = "center") {
  g.font = `bold ${size}px Consolas, "Courier New", monospace`;
  g.textAlign = align;
  // a dark drop shadow keeps text readable over the colourful sky
  g.fillStyle = "rgba(5,3,15,.85)";
  g.fillText(value, x + 1.5, y + 1.5);
  g.fillStyle = colour;
  g.fillText(value, x, y);
}

/** Large text with a coloured halo, like a neon sign. */
function neon(g: G, value: string, x: number, y: number, size: number, colour: string, halo: string) {
  g.font = `bold ${size}px Consolas, "Courier New", monospace`;
  g.textAlign = "center";
  g.lineJoin = "round";
  const alpha = g.globalAlpha;
  for (const [width, strength] of [[size * 0.34, 0.18], [size * 0.2, 0.35], [size * 0.09, 0.9]] as const) {
    g.globalAlpha = alpha * strength;
    g.strokeStyle = halo;
    g.lineWidth = width;
    g.strokeText(value, x, y);
  }
  g.globalAlpha = alpha;
  g.fillStyle = colour;
  g.fillText(value, x, y);
}

function box(g: G, x: number, y: number, w: number, h: number, colour: string) {
  g.fillStyle = colour;
  g.fillRect(x, y, w, h);
}

function circle(g: G, x: number, y: number, r: number, colour: string, fill: boolean) {
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  if (fill) {
    g.fillStyle = colour;
    g.fill();
  } else {
    g.strokeStyle = colour;
    g.lineWidth = 2;
    g.stroke();
  }
}

let sky: ReturnType<typeof createBackground> | null = null;

const HERO_LIGHT: Record<Hero, string> = { astro: "#3fd8ff", nova: "#ff5fc0", vex: "#9bff4a" };

const HEART_ROWS = [".kk...kk.", "krrk.krrk", "krwrkrrrk", "krrrrrrrk", ".krrrrrk.", "..krrrk..", "...krk...", "....k...."];

/** A beating pixel heart. size is the width of one of its pixels. */
function heart(g: G, x: number, y: number, size: number, time: number) {
  const beat = size * (1 + 0.12 * Math.max(0, Math.sin(time * 6)));
  glow(g, x, y, beat * 9, "#ff3f6a", 0.75);
  HEART_ROWS.forEach((row, j) => {
    [...row].forEach((dot, i) => {
      if (dot !== ".") box(g, x + (i - 4.5) * beat, y + (j - 4) * beat, beat + 0.4, beat + 0.4, dot === "k" ? "#3a0414" : dot === "w" ? "#ffd0da" : "#ff3558");
    });
  });
}

/** At the edge of the screen, the way to a heart out of sight. */
function pointer(g: G, scene: Scene, at: Vector | null, icon: (x: number, y: number) => void) {
  const { view, game, shake } = scene;
  const { player } = game.round;
  if (!at) return;
  const x = view.width / 2 + at.x - player.x + shake.x;
  const y = view.height / 2 + at.y - player.y + shake.y;
  if (x > 0 && x < view.width && y > 48 && y < view.height) return;
  const px = Math.min(view.width - 24, Math.max(24, x));
  const py = Math.min(view.height - 24, Math.max(118, y));
  const angle = Math.atan2(y - py, x - px);
  icon(px, py);
  g.fillStyle = C.cream;
  g.beginPath();
  g.moveTo(px + Math.cos(angle) * 21, py + Math.sin(angle) * 21);
  g.lineTo(px + Math.cos(angle + 0.45) * 13, py + Math.sin(angle + 0.45) * 13);
  g.lineTo(px + Math.cos(angle - 0.45) * 13, py + Math.sin(angle - 0.45) * 13);
  g.fill();
}

function drawSwapButton(g: G, game: Game, view: View) {
  const { power, powers } = game.round;
  if (!power || powers.length < 2) return;
  const r = swapButton(view);
  panel(g, r, POWER_COLOURS[power], true);
  powerIcon(g, power, r.x + r.w / 2, r.y + 26);
  text(g, "BYT", r.x + r.w / 2, r.y + 56, 13, C.cream);
}

function crystals(g: G, round: Round, time: number) {
  for (const c of round.crystals) {
    // blinks when it is about to disappear
    const left = CRYSTALS.lifetime - c.age;
    if (!c.pulled && left < CRYSTALS.warning && Math.floor(left * 6) % 2 === 0) continue;
    const colour = c.value > 1 ? C.gold : C.teal;
    const bob = Math.sin(time * 4 + c.x * 0.1) * 1.2;
    const y = c.y + bob;
    glow(g, c.x, y, 11, colour, 0.5);
    g.fillStyle = colour;
    g.beginPath();
    g.moveTo(c.x, y - 6);
    g.lineTo(c.x + 4, y);
    g.lineTo(c.x, y + 6);
    g.lineTo(c.x - 4, y);
    g.fill();
    box(g, c.x - 1.5, y - 3, 2, 4, C.cream);
  }
}

function monsters(g: G, round: Round, sprites: Sprites) {
  const { player } = round;
  for (const m of round.monsters) {
    const index = (round.stage - 1) % sprites.bosses.length;
    const looks = m.kind === "boss" ? sprites.bosses[index]! : sprites[m.kind][m.tier]!;
    const rate = m.kind === "bat" ? 9 : m.kind === "boss" ? 3 : 4;
    const frame = frameAt(round.time, 2, rate, m.maxHealth * 7);
    const image = looks[m.flash > 0 ? "hit" : "normal"][frame]!;
    const size = m.kind === "boss" ? 3 : 2;
    const w = image.width * size;
    const h = image.height * size;
    const pose = posture(m, round.time, player.x - m.x);
    if (m.kind === "boss") glow(g, m.x, m.y, 70, BOSS_COLOURS[index]!, 0.45 + 0.1 * Math.sin(round.time * 3));
    // squashed and leaning around the feet
    const before = g.getTransform();
    g.translate(Math.round(m.x), Math.round(m.y + h / 2 - pose.lift));
    g.transform(pose.wide, 0, -pose.lean * pose.tall, pose.tall, 0, 0);
    g.drawImage(image, -w / 2, -h, w, h);
    g.setTransform(before);
    if (m.kind === "boss") {
      box(g, m.x - 36, m.y - 52, 72, 8, C.ink);
      box(g, m.x - 34, m.y - 50, 68, 4, C.deep);
      box(g, m.x - 34, m.y - 50, 68 * Math.max(0, m.health / m.maxHealth), 4, C.coral);
    }
  }
}

function mines(g: G, round: Round, time: number) {
  for (const m of round.mines) {
    const armed = m.age >= ARSENAL.mine.armTime;
    glow(g, m.x, m.y, 15, armed ? C.green : C.stone, 0.4 + 0.15 * Math.sin(time * 5 + m.x));
    g.strokeStyle = C.green;
    g.lineWidth = 2;
    g.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      g.moveTo(m.x + Math.cos(a) * 5, m.y + Math.sin(a) * 5);
      g.lineTo(m.x + Math.cos(a) * 10, m.y + Math.sin(a) * 10);
    }
    g.stroke();
    circle(g, m.x, m.y, 7, C.green, true);
    circle(g, m.x, m.y, 5, C.ink, true);
    circle(g, m.x, m.y, 2.5, armed ? C.coral : C.stone, true);
  }
}

/** The flamethrower: white at the mouth, then yellow, orange and a dark red that fades. */
function embers(g: G, effects: Effects) {
  // one light in the thick of the flame
  const middle = effects.embers[effects.embers.length >> 1];
  if (middle) glow(g, middle.x, middle.y, 62, "#ff7a1f", 0.6);
  g.save();
  g.globalCompositeOperation = "lighter";
  for (const e of effects.embers) {
    const left = e.life / EFFECT.emberTime;
    const size = 4 + (1 - left) * 9;
    g.globalAlpha = Math.min(1, left * 2.6) * 0.85;
    g.fillStyle = left > 0.78 ? "#fff4c0" : left > 0.45 ? "#ffc23a" : left > 0.18 ? "#ff6a1f" : "#c0301a";
    g.beginPath();
    g.arc(e.x, e.y, size, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

/** A little flying robot: a steel body, a lit eye and two rotors. */
function drones(g: G, round: Round, time: number) {
  for (const weapon of round.weapons) {
    if (weapon.id !== "drone") continue;
    dronePositions(round, weapon).forEach((p, i) => {
      const y = p.y + Math.sin(time * 5 + i * 2) * 2;
      glow(g, p.x, y, 20, C.teal, 0.55);
      const spin = Math.abs(Math.sin(time * 38 + i)) * 7 + 2;
      box(g, p.x - 11, y - 8, 2, 5, C.stone);
      box(g, p.x + 9, y - 8, 2, 5, C.stone);
      box(g, p.x - 10 - spin / 2, y - 10, spin, 2, C.cream);
      box(g, p.x + 10 - spin / 2, y - 10, spin, 2, C.cream);
      box(g, p.x - 11, y - 3, 22, 3, C.stone);
      circle(g, p.x, y, 8, C.ink, true);
      circle(g, p.x, y, 6.5, "#b8c4e0", true);
      circle(g, p.x, y + 1, 3.5, C.ink, true);
      circle(g, p.x, y + 1, 2, C.teal, true);
    });
  }
}

function rings(g: G, effects: Effects, player: Vector) {
  for (const ring of effects.rings) {
    const left = ring.life / EFFECT.ringTime;
    const at = ring.colour ? ring : player;
    const colour = ring.colour ? C.coral : C.violet;
    const radius = ring.radius * (1 - left * 0.8);
    glow(g, at.x, at.y, radius * 1.3, colour, left * 0.45);
    g.globalAlpha = left;
    circle(g, at.x, at.y, radius, colour, false);
    circle(g, at.x, at.y, radius * 0.85, ring.colour ? C.gold : C.pink, false);
    if (ring.heavy) {
      g.lineWidth = 9;
      g.strokeStyle = colour;
      g.beginPath();
      g.arc(at.x, at.y, radius, 0, Math.PI * 2);
      g.stroke();
      circle(g, at.x, at.y, radius, C.cream, false);
    }
    g.globalAlpha = 1;
  }
}

function beams(g: G, effects: Effects) {
  g.save();
  g.globalCompositeOperation = "lighter";
  g.lineJoin = "round";
  g.lineCap = "round";
  for (const beam of effects.beams) {
    const left = beam.life / EFFECT.beamTime;
    const layers = [[beam.width * 4, C[beam.colour], 0.22], [beam.width * 2, C[beam.colour], 0.75], [Math.max(1.5, beam.width * 0.6), C.cream, 1]] as const;
    for (const [width, colour, strength] of layers) {
      g.globalAlpha = left * strength;
      g.strokeStyle = colour;
      g.lineWidth = width;
      g.beginPath();
      beam.points.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
      g.stroke();
    }
    const end = beam.points[beam.points.length - 1]!;
    glow(g, end.x, end.y, beam.width * 4, C[beam.colour], left);
  }
  g.restore();
}

function rocketsAndBlades(g: G, round: Round, time: number) {
  for (const r of round.rockets) {
    const flame = 5 + 3 * Math.sin(time * 40 + r.x);
    glow(g, r.x - Math.cos(r.angle) * 11, r.y - Math.sin(r.angle) * 11, 16, "#ff9a3c", 0.9);
    g.save();
    g.translate(r.x, r.y);
    g.rotate(r.angle);
    box(g, -9 - flame, -2, flame, 4, C.gold);
    box(g, -10, -1, 4, 2, C.cream);
    box(g, -8, -5, 4, 10, C.coral);
    box(g, -7, -3.5, 13, 7, C.cream);
    box(g, -7, 1.5, 13, 2, C.stone);
    box(g, 6, -3, 3, 6, C.coral);
    box(g, 9, -1.5, 2, 3, C.coral);
    box(g, 0, -2, 3, 3, C.blue);
    g.restore();
  }
  for (const b of round.blades) {
    glow(g, b.x, b.y, 24, C.teal, 0.65);
    g.save();
    g.translate(b.x, b.y);
    g.rotate(b.age * 18);
    for (let i = 0; i < 6; i++) {
      g.rotate(Math.PI / 3);
      g.fillStyle = i % 2 ? C.teal : C.cream;
      g.beginPath();
      g.moveTo(4, -5);
      g.lineTo(15, -1);
      g.lineTo(5, 5);
      g.fill();
    }
    circle(g, 0, 0, 7, C.teal, true);
    circle(g, 0, 0, 4, C.cream, true);
    circle(g, 0, 0, 1.5, C.ink, true);
    g.restore();
  }
}

function shots(g: G, round: Round) {
  // the third figure shoots beams from its eyes
  const beam = round.hero === "vex";
  const length = beam ? 20 : 9;
  for (const s of round.shots) {
    const speed = Math.hypot(s.vx, s.vy) || 1;
    glow(g, s.x, s.y, 12, beam ? "#ff4a2a" : "#ffb13c", 0.8);
    g.strokeStyle = beam ? "#ff5a36" : C.gold;
    g.lineWidth = 4;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(s.x - (s.vx / speed) * length, s.y - (s.vy / speed) * length);
    g.lineTo(s.x, s.y);
    g.stroke();
    box(g, s.x - 1.5, s.y - 1.5, 3, 3, C.cream);
  }
}

function orbs(g: G, round: Round) {
  const { player } = round;
  if (!player.orbs) return;
  g.globalAlpha = 0.3;
  circle(g, player.x, player.y, ORBS.radius, C.teal, false);
  g.globalAlpha = 1;
  for (let i = 0; i < player.orbs; i++) {
    const orb = orbPosition(round, i);
    glow(g, orb.x, orb.y, 18, C.teal, 0.8);
    circle(g, orb.x, orb.y, 6, C.teal, true);
    circle(g, orb.x - 1.5, orb.y - 1.5, 2.5, C.cream, true);
  }
}

function astronaut(g: G, scene: Scene, sprites: Sprites) {
  const { player, time } = scene.game.round;
  const image = suit(sprites, scene.game.hero, scene.game.round.mastery)[scene.moving ? frameAt(time, 2, 8) : frameAt(scene.clock, 2, 1.5)]!;
  const float = Math.sin(scene.clock * 3) * 1.2;
  glow(g, player.x, player.y, 34, HERO_LIGHT[scene.game.hero], 0.28);
  g.save();
  const hop = scene.moving ? Math.abs(Math.sin(scene.clock * 13)) * 3 : 0;
  g.translate(Math.round(player.x), Math.round(player.y + float - hop));
  if (scene.moving) g.rotate(player.facing * 0.13);
  g.scale(player.facing, 1);
  if (scene.moving) {
    const flame = 7 + 4 * Math.sin(scene.clock * 45);
    glow(g, -13, 8, 14, "#ff7a3c", 0.9);
    box(g, -15, 8, 5, flame, C.gold);
    box(g, -14, 8, 3, flame * 0.55, C.cream);
  }
  // the third figure has a finer drawing, shown at its own size
  if (scene.game.hero === "vex") g.drawImage(image, -image.width / 2, -30);
  else g.drawImage(image, -image.width, -image.height, image.width * 2, image.height * 2);
  g.restore();
}

/** Sparks add light to each other. A faint larger square is a far cheaper halo than a lamp each. */
function particles(g: G, effects: Effects) {
  g.save();
  g.globalCompositeOperation = "lighter";
  for (const p of effects.particles) {
    g.globalAlpha = 0.25;
    box(g, p.x - p.size, p.y - p.size, p.size * 2, p.size * 2, C[p.colour]);
    g.globalAlpha = 1;
    box(g, p.x - p.size / 2, p.y - p.size / 2, p.size, p.size, C[p.colour]);
  }
  g.restore();
}

function world(g: G, scene: Scene, sprites: Sprites) {
  const { game, view, effects, shake } = scene;
  const { round } = game;
  const { player } = round;
  sky ??= createBackground();
  const camera = { x: player.x - shake.x, y: player.y - shake.y };
  // the title screen drifts slowly through space
  const menu = game.screen === "title" || game.screen === "guide" || game.screen === "awards";
  if (menu) camera.x += scene.clock * 20;
  sky(g, view, camera, themeFor(menu ? 1 : round.stage), scene.clock);
  if (menu) return;
  g.save();
  g.translate(view.width / 2 - player.x + shake.x, view.height / 2 - player.y + shake.y);
  const planet = themeFor(round.stage).ground !== null;
  if (planet) {
    drawSplats(g, effects);
    drawShadows(g, round);
  }
  drawLights(g, round, effects, HERO_LIGHT[game.hero]);
  drawPuffs(g, effects, planet);
  crystals(g, round, scene.clock);
  mines(g, round, scene.clock);
  drawStageBomb(g, round, scene.clock);
  if (round.heart) heart(g, round.heart.x, round.heart.y, 2.5, scene.clock);
  drawFires(g, round, scene.clock);
  drawWarnings(g, round, scene.clock);
  rings(g, effects, player);
  monsters(g, round, sprites);
  drawChunks(g, effects);
  drawAfflictions(g, round, scene.clock);
  drawBolts(g, round, scene.clock);
  shield(g, round);
  strength(g, round, scene.clock);
  beams(g, effects);
  embers(g, effects);
  rocketsAndBlades(g, round, scene.clock);
  shots(g, round);
  orbs(g, round);
  drones(g, round, scene.clock);
  astronaut(g, scene, sprites);
  drawMuzzle(g, round);
  if (player.slowed > 0) {
    glow(g, player.x, player.y, 30, "#bfeaff", 0.8);
    circle(g, player.x, player.y, 20, "#cfeeff", false);
  }
  drawHostiles(g, round);
  particles(g, effects);
  g.restore();
}

function damageGlow(g: G, view: View, glow: number) {
  if (glow <= 0) return;
  const inner = Math.min(view.width, view.height) * 0.3;
  const outer = Math.hypot(view.width, view.height) / 2;
  const gradient = g.createRadialGradient(view.width / 2, view.height / 2, inner, view.width / 2, view.height / 2, outer);
  gradient.addColorStop(0, "rgba(238,60,60,0)");
  gradient.addColorStop(1, `rgba(238,60,60,${0.7 * (glow / EFFECT.glowTime)})`);
  g.fillStyle = gradient;
  g.fillRect(0, 0, view.width, view.height);
}

function bar(g: G, x: number, y: number, w: number, h: number, share: number, from: string, to: string) {
  const width = w * Math.min(1, Math.max(0, share));
  box(g, x, y, w, h, C.deep);
  const gradient = g.createLinearGradient(x, 0, x + w, 0);
  gradient.addColorStop(0, from);
  gradient.addColorStop(1, to);
  g.fillStyle = gradient;
  g.fillRect(x, y, width, h);
  box(g, x, y, width, 1.5, "rgba(255,255,255,.45)");
  if (width > 1) glow(g, x + width, y + h / 2, 9, to, 0.8);
}

function hud(g: G, scene: Scene) {
  const { view, effects, stick, game } = scene;
  const { round } = game;
  const W = view.width;
  box(g, 0, 0, W, 48, "rgba(10,6,28,.88)");
  box(g, 0, 48, W, 1.5, C.violet);
  text(g, `NIVÅ ${round.level}`, 12, 21, 16, C.gold, "left");
  text(g, clock(round.time), W / 2, 22, 19, C.cream);
  text(g, `${round.kills} st`, W - 12, 21, 16, C.coral, "right");
  bar(g, 12, 29, W - 24, 6, round.crystalProgress / round.crystalsNeeded, C.blue, C.teal);
  bar(g, 12, 38, W - 24, 6, round.player.health / round.player.maxHealth, C.pink, C.coral);
  text(g, `BANA ${round.stage}/${STAGES.count}`, 12, 70, 14, C.cream, "left");
  if (round.power) text(g, POWER_NAMES[round.power], 12, 88, 12, POWER_COLOURS[round.power], "left");
  if (effects.stageBanner > 0 && effects.bossWarning <= 0 && game.screen === "play") {
    g.globalAlpha = Math.min(1, effects.stageBanner * 2);
    neon(g, `BANA ${effects.stage}`, W / 2, view.height * 0.27, 40, C.cream, C.violet);
    text(g, themeFor(effects.stage).name, W / 2, view.height * 0.27 + 28, 16, C.gold);
    g.globalAlpha = 1;
  }
  if (effects.bossWarning > 0 && game.screen === "play") {
    g.globalAlpha = Math.min(1, effects.bossWarning * 2);
    neon(g, "BOSS!", W / 2, view.height * 0.27, 44, C.cream, "#ff2f55");
    g.globalAlpha = 1;
  }
  if (stick) {
    g.globalAlpha = 0.7;
    circle(g, stick.originX, stick.originY, STICK.followBeyond, C.stone, false);
    circle(g, stick.x, stick.y, 16, C.stone, true);
    g.globalAlpha = 1;
  }
}

function panel(g: G, r: Rect, colour: string, lit: boolean) {
  const gradient = g.createLinearGradient(0, r.y, 0, r.y + r.h);
  gradient.addColorStop(0, "rgba(54,36,112,.94)");
  gradient.addColorStop(1, "rgba(20,12,48,.94)");
  g.beginPath();
  g.roundRect(r.x, r.y, r.w, r.h, 7);
  g.fillStyle = gradient;
  g.fill();
  g.strokeStyle = colour;
  if (lit) {
    g.globalAlpha = 0.25;
    g.lineWidth = 8;
    g.stroke();
    g.globalAlpha = 1;
  }
  g.lineWidth = 2;
  g.stroke();
}

function button(g: G, r: Rect) {
  panel(g, r, C.violet, false);
}

function drawSoundButton(g: G, view: View, soundOn: boolean, label: boolean, onTitle = false) {
  const r = soundButton(view, onTitle);
  button(g, r);
  const colour = soundOn ? C.cream : C.stone;
  box(g, r.x + 8, r.y + 14, 5, 8, colour);
  g.fillStyle = colour;
  g.beginPath();
  g.moveTo(r.x + 13, r.y + 14);
  g.lineTo(r.x + 19, r.y + 9);
  g.lineTo(r.x + 19, r.y + 27);
  g.lineTo(r.x + 13, r.y + 22);
  g.fill();
  g.strokeStyle = soundOn ? C.cream : C.coral;
  g.lineWidth = 2;
  g.beginPath();
  if (soundOn) {
    g.arc(r.x + 19, r.y + 18, 5, -0.8, 0.8);
    g.moveTo(r.x + 19 + 9 * Math.cos(-0.8), r.y + 18 + 9 * Math.sin(-0.8));
    g.arc(r.x + 19, r.y + 18, 9, -0.8, 0.8);
  } else {
    g.moveTo(r.x + 22, r.y + 13);
    g.lineTo(r.x + 30, r.y + 23);
    g.moveTo(r.x + 30, r.y + 13);
    g.lineTo(r.x + 22, r.y + 23);
  }
  g.stroke();
  if (label) buttonLabel(g, r, "LJUD", soundOn);
}

function buttonLabel(g: G, r: Rect, name: string, on: boolean) {
  text(g, name, r.x + r.w / 2, r.y + r.h + 13, 10, C.stone);
  text(g, on ? "PÅ" : "AV", r.x + r.w / 2, r.y + r.h + 25, 10, C.stone);
}

function drawMusicButton(g: G, view: View, musicOn: boolean, label: boolean, onTitle = false) {
  const r = musicButton(view, onTitle);
  button(g, r);
  const colour = musicOn ? C.cream : C.stone;
  // two joined notes
  box(g, r.x + 13, r.y + 10, 3, 15, colour);
  box(g, r.x + 25, r.y + 8, 3, 15, colour);
  box(g, r.x + 13, r.y + 8, 15, 4, colour);
  circle(g, r.x + 11, r.y + 25, 4, colour, true);
  circle(g, r.x + 23, r.y + 23, 4, colour, true);
  if (!musicOn) {
    g.strokeStyle = C.coral;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(r.x + 6, r.y + 30);
    g.lineTo(r.x + 30, r.y + 6);
    g.stroke();
  }
  if (label) buttonLabel(g, r, "MUSIK", musicOn);
}

/** Four corners pointing out, or in when the whole screen is already used. */
function drawFullscreenButton(g: G, view: View, on: boolean | null | undefined, onTitle: boolean) {
  if (on === null || on === undefined) return;
  const r = fullscreenButton(view, onTitle);
  panel(g, r, on ? C.teal : C.violet, on);
  g.strokeStyle = on ? C.teal : C.cream;
  g.lineWidth = 3;
  g.lineCap = "round";
  g.lineJoin = "round";
  g.beginPath();
  for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) {
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    const corner = on ? 4 : 10;
    const reach = on ? 6 : -6;
    g.moveTo(cx + sx * (corner + reach), cy + sy * corner);
    g.lineTo(cx + sx * corner, cy + sy * corner);
    g.lineTo(cx + sx * corner, cy + sy * (corner + reach));
  }
  g.stroke();
  g.lineCap = "butt";
  buttonLabel(g, r, "HELSKÄRM", on);
}

function drawPauseButton(g: G, view: View) {
  const r = pauseButton(view);
  button(g, r);
  box(g, r.x + 11, r.y + 10, 5, 16, C.cream);
  box(g, r.x + 21, r.y + 10, 5, 16, C.cream);
}

/** A striped sun setting behind a grid that rolls toward the player. */
function horizon(g: G, view: View, time: number) {
  const x = view.width / 2;
  const textBottom = view.height / 2 + 158;
  const room = view.height - textBottom;
  const line = view.height - Math.max(22, room * 0.45);
  const radius = Math.min(70, line - textBottom);
  if (radius > 20) {
    glow(g, x, line, radius * 2, "#ff3f9a", 0.55);
    g.save();
    g.beginPath();
    g.arc(x, line, radius, Math.PI, Math.PI * 2);
    g.clip();
    const sun = g.createLinearGradient(0, line - radius, 0, line);
    sun.addColorStop(0, "#ffe66b");
    sun.addColorStop(1, "#ff2f8f");
    g.fillStyle = sun;
    g.fillRect(x - radius, line - radius, radius * 2, radius);
    for (let i = 0; i < 5; i++) box(g, x - radius, line - i * i * 2 - 5, radius * 2, 4 - i * 0.6, "#17082e");
    g.restore();
  }
  box(g, 0, line, view.width, view.height - line, "rgba(14,5,36,.9)");
  box(g, 0, line, view.width, 1.5, C.pink);
  g.strokeStyle = C.violet;
  g.lineWidth = 1;
  g.beginPath();
  for (let i = -9; i <= 9; i++) {
    g.moveTo(x + i * 14, line);
    g.lineTo(x + i * 70, view.height);
  }
  for (let i = 0; i < 6; i++) {
    const near = ((i + ((time * 0.7) % 1)) / 6) ** 2;
    const y = line + near * (view.height - line);
    g.moveTo(0, y);
    g.lineTo(view.width, y);
  }
  g.stroke();
}

// the studio's colours, as in DropZone
const STUDIO = { ink: "#0d0b1a", amber: "#ffb030", mist: "#c9c2e8" };

/** A centred line in the studio's pixel font; size is the width of one font pixel. */
function studioText(g: G, value: string, x: number, y: number, size: number, colour: string) {
  const left = Math.round(x - (textWidth(value) * size) / 2);
  for (const [px, py] of pixels(value)) box(g, left + px * size, y + py * size, size, size, colour);
}

function splash(g: G, view: View) {
  const x = view.width / 2;
  const y = Math.round(view.height / 2);
  box(g, 0, 0, view.width, view.height, STUDIO.ink);
  studioText(g, "DUTCH GAME", x, y - 58, 4, STUDIO.amber);
  studioText(g, "STUDIOS", x, y - 14, 4, STUDIO.amber);
  studioText(g, "presents", x, y + 42, 2, STUDIO.mist);
}

const suit = (sprites: Sprites, id: Hero, level: number) => (level >= 3 ? sprites.veterans : sprites.heroes)[id];

/** What the round gave the figure, and what a new level brings. */
function experience(g: G, game: Game, view: View, levelY = -118, rewardY = 166) {
  const { hero } = game.round;
  if (!hero) return;
  const x = view.width / 2;
  const y = view.height / 2;
  const level = levelOf(game.xp[hero]);
  text(g, `+${game.gained} erfarenhet · ${HERO_NAMES[hero]} nivå ${level}`, x, y + 62, 13, C.gold);
  if (level <= game.levelBefore) return;
  const rewards: string[] = [];
  for (let n = game.levelBefore + 1; n <= level; n++) {
    const reward = rewardAt(hero, n);
    if (reward) rewards.push(reward);
  }
  neon(g, "NY NIVÅ!", x, y + levelY, levelY > 0 ? 15 : 22, C.gold, "#ff2f9a");
  rewards.slice(-2).forEach((reward, i) => text(g, `Nytt: ${reward}`, x, y + rewardY + i * 14, 12, C.cream));
}

/** The strength of the highest level: a golden bubble, or crackling arcs around the rush. */
function strength(g: G, round: Round, time: number) {
  if (round.superTime <= 0) return;
  const { x, y } = round.player;
  const dutch = round.hero === "astro";
  const roar = round.hero === "vex";
  glow(g, x, y, 62, dutch ? "#ffd24a" : roar ? "#9bff4a" : "#5ff0ff", 0.75);
  g.strokeStyle = dutch ? "#fff0a8" : roar ? "#e4ffc8" : "#d8fdff";
  g.lineWidth = dutch ? 4 : 2;
  g.beginPath();
  if (dutch) g.arc(x, y, 28 + Math.sin(time * 12) * 2, 0, Math.PI * 2);
  else {
    for (let i = 0; i <= 14; i++) {
      const a = (i / 14) * Math.PI * 2 + time * 7;
      const r = i % 2 ? 40 + Math.sin(time * 31 + i) * 7 : 22;
      if (i) g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      else g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
  }
  g.stroke();
}

/** One measure of a figure, as a bar against the better of the two. */
function measure(g: G, r: Rect, y: number, label: string, value: number, most: number, colour: string) {
  text(g, label, r.x + 7, y + 7, 11, C.stone, "left");
  bar(g, r.x + 37, y, r.w - 66, 7, value / most, colour, colour);
  text(g, String(value), r.x + r.w - 6, y + 7, 11, C.cream, "right");
}

/** The third figure before it is unlocked: a dark shape, a padlock and what it takes. */
function lockedCard(g: G, r: Rect, sprites: Sprites) {
  const middle = r.x + r.w / 2;
  panel(g, r, "#3b3366", false);
  const shape = sprites.vexShadow;
  g.imageSmoothingEnabled = false;
  g.drawImage(shape, middle - shape.width * 0.65, r.y + 8, shape.width * 1.3, shape.height * 1.3);
  box(g, middle - 11, r.y + 40, 22, 17, C.gold);
  g.strokeStyle = C.gold;
  g.lineWidth = 4;
  g.beginPath();
  g.arc(middle, r.y + 40, 7, Math.PI, 0);
  g.stroke();
  box(g, middle - 2, r.y + 45, 4, 7, C.ink);
  text(g, "? ? ?", middle, r.y + 99, 16, C.cream);
  text(g, "Klara spelet", middle, r.y + 119, 12, C.gold);
}

/** The figures to choose between, with what sets them apart. */
function heroCards(g: G, game: Game, view: View, sprites: Sprites, time: number) {
  const stats = (id: Hero) => statsAt(levelOf(game.xp[id]), HERO_STATS[id]);
  const best = (pick: "health" | "speed") => Math.round(Math.max(...HEROES.filter((id) => id !== "vex" || game.progress.vex).map((id) => stats(id)[pick])));
  heroRects(view).forEach((r, i) => {
    const id = HEROES[i]!;
    if (id === "vex" && !game.progress.vex) {
      lockedCard(g, r, sprites);
      return;
    }
    const chosen = id === game.hero;
    const middle = r.x + r.w / 2;
    panel(g, r, chosen ? HERO_LIGHT[id] : "#3b3366", chosen);
    const level = levelOf(game.xp[id]);
    const image = suit(sprites, id, level)[chosen ? frameAt(time, 2, 3) : 0]!;
    const float = chosen ? Math.sin(time * 2.6) * 2 : 0;
    if (chosen) glow(g, middle, r.y + 30, 38, HERO_LIGHT[id], 0.45);
    g.imageSmoothingEnabled = false;
    g.globalAlpha = chosen ? 1 : 0.85;
    const size = id === "vex" ? 1.15 : 2.5;
    g.drawImage(image, middle - (image.width * size) / 2, r.y + 3 + float, image.width * size, image.height * size);
    g.globalAlpha = 1;
    text(g, HERO_NAMES[id], middle, r.y + 75, 16, chosen ? C.cream : C.stone);
    measure(g, r, r.y + 83, "LIV", stats(id).health, best("health"), C.coral);
    measure(g, r, r.y + 97, "FART", Math.round(stats(id).speed), best("speed"), C.teal);
    text(g, level === LEVEL_CAP ? "NIVÅ 10 · MAX" : `NIVÅ ${level}`, middle, r.y + 120, 12, C.gold);
    const done = level === LEVEL_CAP ? 1 : (game.xp[id] - xpToReach(level)) / (xpToReach(level + 1) - xpToReach(level));
    bar(g, r.x + 10, r.y + 124, r.w - 20, 4, done, C.gold, C.gold);
  });
}

/** The shield: a thin ring while ready, a bright bubble while working. */
function shield(g: G, round: Round) {
  if (!round.player.shield || (round.shieldWait > 0 && round.shieldTime <= 0)) return;
  const { x, y } = round.player;
  const working = round.shieldTime > 0;
  if (working) glow(g, x, y, 44, "#7ff6ff", 0.7);
  g.globalAlpha = working ? 0.95 : 0.45;
  g.lineWidth = working ? 3 : 1.5;
  g.strokeStyle = "#9ffbff";
  g.beginPath();
  g.arc(x, y, 25, 0, Math.PI * 2);
  g.stroke();
  g.globalAlpha = 1;
}

function title(g: G, game: Game, view: View, sprites: Sprites, time: number) {
  const x = view.width / 2;
  const y = view.height / 2;
  box(g, 0, 0, view.width, view.height, "rgba(13,8,32,.45)");
  horizon(g, view, time);
  neon(g, "SWARMZONE", x, y - 80, 40, C.gold, "#ff2f9a");
  heroCards(g, game, view, sprites, time);
  const saved = game.checkpoint;
  if (saved) {
    const { resume, fresh } = continueButtons(view);
    panel(g, resume, C.teal, true);
    text(g, `FORTSÄTT · BANA ${saved.stage}`, resume.x + resume.w / 2, resume.y + 19, 15, C.cream);
    text(g, `${HERO_NAMES[saved.hero]} · nivå ${saved.level}`, resume.x + resume.w / 2, resume.y + 33, 11, C.gold);
    panel(g, fresh, C.pink, false);
    text(g, "NY RUNDA", fresh.x + fresh.w / 2, fresh.y + 25, 14, C.cream);
    return;
  }
  g.globalAlpha = 0.8 + 0.2 * Math.sin(time * 3);
  neon(g, "TRYCK FÖR ATT STARTA", x, y + 99, 18, C.cream, "#14b8c8");
  g.globalAlpha = 1;
  text(g, "Dra med tummen eller styr med WASD", x, y + 117, 12, C.cream);
  text(g, `Du skjuter automatiskt · ${STAGES.count} banor`, x, y + 132, 12, C.pink);
}

function upgradeCards(g: G, game: Game, view: View) {
  const { round } = game;
  box(g, 0, 0, view.width, view.height, "rgba(13,11,30,.8)");
  const wide = view.width > view.height;
  const cards = cardRects(view, round.offered.length);
  const top = cards[0]?.y ?? view.height / 2;
  neon(g, game.round.time === 0 ? "STARTBONUS" : "NY NIVÅ!", view.width / 2, top - 46, 32, C.cream, "#ff2f9a");
  text(g, "Välj en uppgradering", view.width / 2, top - 20, 14, C.cream);
  round.offered.forEach((id, i) => {
    const choice = describeChoice(round, id);
    const r = cards[i]!;
    const colour = C[choice.colour];
    const middle = r.x + r.w / 2;
    frame(g, r, colour);
    text(g, choice.name, middle, r.y + r.h / 2 - 12, wide ? 14 : 19, colour);
    text(g, choice.text, middle, r.y + r.h / 2 + 14, wide ? 11 : 13, C.cream);
    text(g, choice.tag, middle, r.y + r.h - 10, 11, choice.tag === "NYTT VAPEN" ? C.gold : C.stone);
  });
}

const frame = (g: G, r: Rect, colour: string) => panel(g, r, colour, colour !== C.deep);

function guideEntry(g: G) {
  const r = guideButton;
  panel(g, r, C.teal, false);
  text(g, "? GUIDE", r.x + r.w / 2, r.y + 23, 14, C.cream);
}

function guideScreen(g: G, game: Game, view: View) {
  const x = view.width / 2;
  const page = GUIDE[game.page]!;
  // centred on tall screens, from the top on low ones
  const top = Math.max(0, (view.height - 360) / 2 - 20);
  box(g, 0, 0, view.width, view.height, "rgba(13,11,30,.86)");
  neon(g, page.title, x, top + 44, 23, C.gold, "#ff2f9a");
  text(g, `Sida ${game.page + 1} av ${GUIDE.length}`, x, top + 66, 11, C.stone);
  page.lines.forEach((line, i) => text(g, line, x, top + 96 + i * 21, 13, C.cream));
  const { previous, back, next } = guideButtons(view);
  const button = (r: Rect, label: string, colour: string, on: boolean) => {
    g.globalAlpha = on ? 1 : 0.35;
    panel(g, r, colour, false);
    text(g, label, r.x + r.w / 2, r.y + 25, 14, C.cream);
    g.globalAlpha = 1;
  };
  button(previous, "‹ FÖRRA", C.teal, game.page > 0);
  button(back, "TILLBAKA", C.pink, true);
  button(next, "NÄSTA ›", C.teal, game.page < GUIDE.length - 1);
}

function pauseScreen(g: G, view: View) {
  box(g, 0, 0, view.width, view.height, "rgba(13,11,30,.8)");
  neon(g, "PAUS", view.width / 2, view.height / 2, 36, C.cream, C.violet);
  text(g, "Tryck för att fortsätta", view.width / 2, view.height / 2 + 32, 15, C.teal);
}

function gameOver(g: G, game: Game, view: View) {
  const x = view.width / 2;
  const y = view.height / 2;
  box(g, 0, 0, view.width, view.height, "rgba(13,11,30,.84)");
  neon(g, "GAME OVER", x, y - 70, 38, C.cream, "#ff2f55");
  text(g, `Du överlevde ${clock(game.round.time)}`, x, y - 22, 19, C.cream);
  text(g, `Bana ${game.round.stage}, ${game.round.kills} monster, nivå ${game.round.level}`, x, y + 6, 15, C.cream);
  text(g, `Rekord ${clock(game.bestTime)}`, x, y + 36, 16, C.gold);
  text(g, "Tryck för att spela igen", x, y + 90, 17, C.teal);
  changeHero(g, view);
  experience(g, game, view);
}

/** New awards, one under the other. */
function notices(g: G, effects: Effects, view: View, top: number) {
  effects.notices.forEach((n, i) => {
    g.globalAlpha = Math.min(1, n.life * 2);
    neon(g, n.text, view.width / 2, top + i * 22, 16, C.gold, "#ff2f9a");
    g.globalAlpha = 1;
  });
}

/** The way to the awards, beside the guide. */
function awardsEntry(g: G, game: Game) {
  const r = awardsButton;
  panel(g, r, C.gold, false);
  text(g, `★ ${game.progress.awards.length}/${AWARD_IDS.length}`, r.x + r.w / 2, r.y + 23, 14, C.gold);
}

function awardsScreen(g: G, game: Game, view: View) {
  const x = view.width / 2;
  const { back } = guideButtons(view);
  box(g, 0, 0, view.width, view.height, "rgba(13,11,30,.88)");
  const row = Math.min(36, (back.y - 62) / AWARD_IDS.length);
  const top = Math.max(0, (back.y - 62 - row * AWARD_IDS.length) / 2);
  neon(g, "UTMÄRKELSER", x, top + 32, 23, C.gold, "#ff2f9a");
  AWARD_IDS.forEach((id, i) => {
    const y = top + 46 + i * row;
    const has = game.progress.awards.includes(id);
    panel(g, { x: x - 150, y, w: 300, h: row - 3 }, has ? C.gold : "#3b3366", false);
    text(g, has ? "★" : "☆", x - 132, y + row / 2 + 5, 18, has ? C.gold : C.stone);
    text(g, AWARDS[id].name, x - 112, y + row / 2 - 3, 12, has ? C.cream : C.stone, "left");
    text(g, AWARDS[id].text, x - 112, y + row / 2 + 9, 10, has ? C.gold : C.stone, "left");
  });
  panel(g, back, C.pink, false);
  text(g, "TILLBAKA", back.x + back.w / 2, back.y + 25, 14, C.cream);
}

function changeHero(g: G, view: View) {
  const r = heroButton(view);
  panel(g, r, C.pink, false);
  text(g, "BYT FIGUR", r.x + r.w / 2, r.y + 23, 15, C.cream);
}

const SPARKS = ["#ffd24a", "#ff6fd0", "#35f0d2", "#9bff4a", "#ff6b63"];

/** Rockets of light that burst, one after another, in places that differ each time. */
function fireworks(g: G, view: View, time: number) {
  g.save();
  g.globalCompositeOperation = "lighter";
  for (let i = 0; i < 5; i++) {
    const age = (time + i * 0.37) % 1.8;
    const turn = Math.floor((time + i * 0.37) / 1.8);
    const x = view.width * (0.1 + (((i * 0.37 + turn * 0.61) % 1) * 0.8));
    const y = view.height * (0.08 + ((i * 0.53 + turn * 0.29) % 1) * 0.5);
    const colour = SPARKS[(i + turn) % SPARKS.length]!;
    const reach = 62 * (1 - (1 - age / 1.8) ** 3);
    g.globalAlpha = Math.max(0, 1 - age / 1.5);
    if (age < 0.5) glow(g, x, y, 46, colour, 0.5 - age);
    g.fillStyle = colour;
    for (let s = 0; s < 18; s++) {
      const a = (s / 18) * Math.PI * 2 + turn;
      const far = s % 2 ? reach : reach * 0.62;
      g.fillRect(x + Math.cos(a) * far - 1.5, y + Math.sin(a) * far + age * age * 16 - 1.5, 3, 3);
    }
  }
  g.restore();
}

/** The first time the game is cleared: the third figure steps out of the dark. */
function unlockScreen(g: G, game: Game, view: View, sprites: Sprites, time: number) {
  const x = view.width / 2;
  box(g, 0, 0, view.width, view.height, "rgba(8,5,22,.92)");
  const shown = Math.min(1, Math.max(0, (game.screenTime - REVEAL * 0.45) / (REVEAL * 0.55)));
  const figure = sprites.heroes.vex[frameAt(time, 2, 2)]!;
  // on a wide screen the words stand beside the figure, on a tall one below it
  const wide = view.width > view.height;
  const middle = wide ? x - 105 : x;
  const words = wide ? x + 105 : x;
  const room = view.height - (wide ? 62 + 66 : 66 + 150);
  const size = Math.min(4.5, (wide ? 200 : view.width - 60) / figure.width, room / figure.height);
  const w = figure.width * size;
  const h = figure.height * size;
  const top = 62 + (room - h) / 2;
  if (shown > 0) fireworks(g, view, time);
  glow(g, middle, top + h / 2, h * 0.85, "#9bff4a", 0.15 + 0.45 * shown);
  g.imageSmoothingEnabled = false;
  g.drawImage(sprites.vexShadow, middle - w / 2, top, w, h);
  g.globalAlpha = shown;
  g.drawImage(figure, middle - w / 2, top, w, h);
  g.globalAlpha = 1;
  // a flash as the colours arrive
  if (shown > 0 && shown < 0.6) glow(g, middle, top + h / 2, h, "#f4ffe0", 0.6 - shown);
  neon(g, "DU HAR LÅST UPP", x, 44, 24, C.cream, "#14b8c8");
  if (shown < 1) return;
  const { play, menu } = unlockButtons(view);
  const name = wide ? view.height / 2 - 10 : play.y - 62;
  neon(g, HERO_NAMES.vex, words, name, 38, "#d8ffb0", "#3f9a1a");
  const { health, speed } = HERO_STATS.vex;
  text(g, `${health} liv · ${speed} fart`, words, name + 26, 14, C.cream);
  text(g, "Ögonstrålar och blixt", words, name + 48, 13, C.gold);
  panel(g, play, "#9bff4a", true);
  text(g, "SPELA SOM VEX", play.x + play.w / 2, play.y + 25, 14, C.cream);
  panel(g, menu, C.pink, false);
  text(g, "TILL MENYN", menu.x + menu.w / 2, menu.y + 25, 14, C.cream);
}

function victory(g: G, game: Game, view: View, time: number) {
  const x = view.width / 2;
  const y = view.height / 2;
  box(g, 0, 0, view.width, view.height, "rgba(13,11,30,.86)");
  fireworks(g, view, time);
  neon(g, "GRATTIS!", x, y - 112, 44, C.gold, "#ff2f9a");
  neon(g, "DU KLARADE SPELET!", x, y - 74, 23, C.cream, "#14b8c8");
  text(g, `Alla ${STAGES.count} bossar besegrade`, x, y - 44, 15, C.teal);
  text(g, `Tid ${clock(game.round.time)}`, x, y - 14, 19, C.cream);
  text(g, `${game.round.kills} monster, nivå ${game.round.level}`, x, y + 12, 15, C.cream);
  experience(g, game, view, 40, game.unlockedNow ? 128 : 162);
  if (game.unlockedNow) {
    if (game.screenTime >= INPUT_DELAY) neon(g, "Tryck för att fortsätta", x, y + 100, 17, C.cream, "#14b8c8");
    return;
  }
  text(g, "Tryck för att spela igen", x, y + 90, 17, C.teal);
  changeHero(g, view);
}

/** After a boss: the next world already shows behind the card. */
function cleared(g: G, game: Game, view: View) {
  const x = view.width / 2;
  const y = view.height / 2;
  const { stage } = game.round;
  box(g, 0, 0, view.width, view.height, "rgba(13,8,32,.62)");
  neon(g, `BANA ${stage - 1} KLAR!`, x, y - 84, 34, C.gold, "#ff2f9a");
  text(g, `Nästa: bana ${stage} av ${STAGES.count}`, x, y - 44, 15, C.cream);
  neon(g, themeFor(stage).name, x, y + 44, 24, C.cream, "#14b8c8");
  const power = powerOfStage(stage - 1);
  const { powers, power: active } = game.round;
  if (power) text(g, `NY KRAFT: ${POWER_NAMES[power]}`, x, y + 74, 17, POWER_COLOURS[power]);
  else text(g, "Du behåller nivå och vapen", x, y + 74, 13, C.cream);
  if (powers.length) {
    text(g, "Välj bosskraft:", x, y + 93, 12, C.stone);
    powerRects(view, powers.length).forEach((r, i) => {
      const id = powers[i]!;
      panel(g, r, id === active ? POWER_COLOURS[id] : "#3b3366", id === active);
      g.globalAlpha = id === active ? 1 : 0.65;
      powerIcon(g, id, r.x + r.w / 2, r.y + 19);
      text(g, POWER_NAMES[id], r.x + r.w / 2, r.y + 44, 12, C.cream);
      g.globalAlpha = 1;
    });
  }
  const hint = powers.length ? "Tryck utanför för att fortsätta" : "Tryck för att fortsätta";
  if (game.screenTime >= INPUT_DELAY) text(g, hint, x, y + (powers.length ? 173 : 120), powers.length ? 14 : 17, C.teal);
}

export function draw(g: G, scene: Scene, sprites: Sprites): void {
  const { game, view, effects, soundOn, musicOn } = scene;
  g.setTransform(view.scale, 0, 0, view.scale, 0, 0);
  g.imageSmoothingEnabled = false;
  if (game.screen === "splash") {
    splash(g, view);
    return;
  }
  world(g, scene, sprites);
  if (game.screen === "guide") {
    guideScreen(g, game, view);
    return;
  }
  if (game.screen === "awards") {
    awardsScreen(g, game, view);
    return;
  }
  if (game.screen === "title") {
    title(g, game, view, sprites, scene.clock);
    guideEntry(g);
    awardsEntry(g, game);
    drawSoundButton(g, view, soundOn, true, true);
    drawMusicButton(g, view, musicOn, true, true);
    drawFullscreenButton(g, view, scene.fullscreen, true);
    box(g, 0, view.height - 33, view.width, 33, "rgba(13,11,26,.9)");
    studioText(g, "© 2026 DUTCH GAME STUDIOS", view.width / 2, view.height - 24, 2, STUDIO.mist);
    if (game.screenTime < game.titleFade) {
      const shown = Math.floor((game.screenTime / game.titleFade) * INTRO.fadeSteps) / INTRO.fadeSteps;
      g.globalAlpha = 1 - shown;
      box(g, 0, 0, view.width, view.height, STUDIO.ink);
      g.globalAlpha = 1;
    }
    return;
  }
  drawVignette(g, view);
  if (game.screen === "play") damageGlow(g, view, effects.glow);
  if (game.screen === "play") {
    pointer(g, scene, game.round.heart, (x, y) => heart(g, x, y, 2, scene.clock));
    pointer(g, scene, game.round.bomb, (x, y) => bombIcon(g, x, y, 0.85, scene.clock));
    drawFlash(g, view, effects.boomTime);
    if (effects.boomTime > 0) neon(g, "BOOM!", view.width / 2, view.height / 2 - 80, 40, C.gold, "#ff4a1f");
  }
  hud(g, scene);
  if (game.screen === "play") {
    drawSoundButton(g, view, soundOn, false);
    drawMusicButton(g, view, musicOn, false);
    drawPauseButton(g, view);
    drawSwapButton(g, game, view);
  } else if (game.screen === "pick") {
    upgradeCards(g, game, view);
  } else if (game.screen === "pause") {
    pauseScreen(g, view);
    drawSoundButton(g, view, soundOn, true);
    drawMusicButton(g, view, musicOn, true);
    drawFullscreenButton(g, view, scene.fullscreen, false);
  } else if (game.screen === "cleared") {
    cleared(g, game, view);
  } else if (game.screen === "won") {
    victory(g, game, view, scene.clock);
  } else if (game.screen === "unlock") {
    unlockScreen(g, game, view, sprites, scene.clock);
  } else {
    gameOver(g, game, view);
  }
  if (game.screen === "play") notices(g, effects, view, 112);
  else if (game.screen === "cleared") notices(g, effects, view, 18);
}
