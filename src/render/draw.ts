import type { Game } from "../game/screens";
import type { Round, Vector, View } from "../game/state";
import { ORBS } from "../game/tuning";
import { upgradeById } from "../game/upgrades";
import { orbPosition } from "../game/weapons";
import { STICK, type Stick } from "../input/movement";
import { EFFECT, type Effects } from "./effects";
import { cardRects, pauseButton, soundButton, type Rect } from "./layout";
import { COLOURS as C, type Sprites } from "./sprites";

export interface Scene {
  game: Game;
  view: View & { scale: number };
  effects: Effects;
  stick: Stick | null;
  soundOn: boolean;
  shake: Vector;
}

type G = CanvasRenderingContext2D;

const clock = (t: number) => `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(Math.floor(t % 60)).padStart(2, "0")}`;

function text(g: G, value: string, x: number, y: number, size: number, colour: string, align: CanvasTextAlign = "center") {
  g.font = `bold ${size}px Consolas, "Courier New", monospace`;
  g.textAlign = align;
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

/** A repeatable number in [0, 1) per background cell. */
function hash(a: number, b: number) {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
}

function background(g: G, view: View, cx: number, cy: number) {
  box(g, -20, -20, view.width + 40, view.height + 40, C.night);
  const cell = 90;
  for (let i = Math.floor(-cx / cell) - 1; i <= Math.floor((view.width - cx) / cell) + 1; i++) {
    for (let j = Math.floor(-cy / cell) - 1; j <= Math.floor((view.height - cy) / cell) + 1; j++) {
      const x = i * cell + cx;
      const y = j * cell + cy;
      if (hash(i, j) < 0.07) {
        const r = 14 + hash(j, i) * 26;
        circle(g, x + 40, y + 40, r, C.deep, true);
        circle(g, x + 44, y + 44, r * 0.7, C.night, true);
      }
      for (let k = 0; k < 4; k++) box(g, x + hash(i + k, j) * cell, y + hash(i, j + k + 9) * cell, 2, 2, k ? C.deep : C.stone);
    }
  }
}

function monsters(g: G, round: Round, sprites: Sprites) {
  for (const m of round.monsters) {
    const image = sprites[m.kind][m.flash > 0 ? "hit" : "normal"];
    const size = m.kind === "boss" ? 6 : m.kind === "tank" ? 4 : 3;
    const w = image.width * size;
    const h = image.height * size;
    const bob = Math.sin(round.time * 6 + m.maxHealth * 7 + m.x * 0.05) * 1.5;
    g.drawImage(image, Math.round(m.x - w / 2), Math.round(m.y - h / 2 + bob), w, h);
    if (m.kind === "boss") {
      box(g, m.x - 34, m.y - 44, 68, 6, C.deep);
      box(g, m.x - 34, m.y - 44, 68 * Math.max(0, m.health / m.maxHealth), 6, C.coral);
    }
  }
}

function world(g: G, scene: Scene, sprites: Sprites) {
  const { game, view, effects, shake } = scene;
  const { round } = game;
  const { player } = round;
  const cx = view.width / 2 - player.x + shake.x;
  const cy = view.height / 2 - player.y + shake.y;
  background(g, view, cx, cy);
  g.save();
  g.translate(cx, cy);
  for (const c of round.crystals) {
    const colour = c.value > 1 ? C.gold : C.teal;
    box(g, c.x - 2, c.y - 5, 4, 10, colour);
    box(g, c.x - 5, c.y - 2, 10, 4, colour);
    box(g, c.x - 2, c.y - 2, 4, 4, C.cream);
  }
  for (const ring of effects.rings) {
    const left = ring.life / EFFECT.ringTime;
    g.globalAlpha = left;
    circle(g, player.x, player.y, ring.radius * (1 - left * 0.8), C.violet, false);
    circle(g, player.x, player.y, ring.radius * (1 - left * 0.8) * 0.85, C.violet, false);
    g.globalAlpha = 1;
  }
  monsters(g, round, sprites);
  for (const s of round.shots) {
    box(g, s.x - 3, s.y - 3, 6, 6, C.gold);
    box(g, s.x - 1, s.y - 1, 2, 2, C.cream);
  }
  if (player.orbs) {
    g.globalAlpha = 0.35;
    circle(g, player.x, player.y, ORBS.radius, C.teal, false);
    g.globalAlpha = 1;
    for (let i = 0; i < player.orbs; i++) {
      const orb = orbPosition(round, i);
      circle(g, orb.x, orb.y, 7, C.teal, true);
      circle(g, orb.x, orb.y, 3, C.cream, true);
    }
  }
  g.save();
  g.translate(Math.round(player.x), Math.round(player.y));
  g.scale(player.facing, 1);
  g.drawImage(sprites.astronaut, -15, -15, 30, 30);
  g.restore();
  for (const p of effects.particles) box(g, p.x - p.size / 2, p.y - p.size / 2, p.size, p.size, C[p.colour]);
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

function hud(g: G, scene: Scene) {
  const { view, effects, stick, game } = scene;
  const { round } = game;
  const W = view.width;
  box(g, 0, 0, W, 48, "rgba(13,11,30,.9)");
  text(g, `NIVÅ ${round.level}`, 12, 21, 16, C.gold, "left");
  text(g, clock(round.time), W / 2, 22, 19, C.cream);
  text(g, `${round.kills} st`, W - 12, 21, 16, C.coral, "right");
  box(g, 12, 29, W - 24, 6, C.deep);
  box(g, 12, 29, (W - 24) * Math.min(1, round.crystalProgress / round.crystalsNeeded), 6, C.teal);
  box(g, 12, 38, W - 24, 5, C.deep);
  box(g, 12, 38, (W - 24) * Math.max(0, round.player.health / round.player.maxHealth), 5, C.coral);
  if (effects.bossWarning > 0 && game.screen === "play") {
    g.globalAlpha = Math.min(1, effects.bossWarning * 2);
    text(g, "BOSS!", W / 2, view.height * 0.27, 40, C.coral);
    g.globalAlpha = 1;
  }
  if (stick) {
    g.globalAlpha = 0.7;
    circle(g, stick.originX, stick.originY, STICK.followBeyond, C.stone, false);
    circle(g, stick.x, stick.y, 16, C.stone, true);
    g.globalAlpha = 1;
  }
}

function button(g: G, r: Rect) {
  box(g, r.x, r.y, r.w, r.h, "rgba(37,32,77,.85)");
  g.strokeStyle = C.stone;
  g.lineWidth = 2;
  g.strokeRect(r.x, r.y, r.w, r.h);
}

function drawSoundButton(g: G, view: View, soundOn: boolean, label: boolean) {
  const r = soundButton(view);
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
  if (label) text(g, soundOn ? "LJUD PÅ" : "LJUD AV", r.x + r.w / 2, r.y + r.h + 14, 11, C.stone);
}

function drawPauseButton(g: G, view: View) {
  const r = pauseButton(view);
  button(g, r);
  box(g, r.x + 11, r.y + 10, 5, 16, C.cream);
  box(g, r.x + 21, r.y + 10, 5, 16, C.cream);
}

function title(g: G, view: View, sprites: Sprites) {
  const x = view.width / 2;
  const y = view.height / 2;
  box(g, 0, 0, view.width, view.height, "rgba(13,11,30,.82)");
  text(g, "SWARM ZONE", x, y - 80, 38, C.gold);
  g.drawImage(sprites.astronaut, x - 30, y - 50, 60, 60);
  text(g, "Mobil: dra med tummen", x, y + 50, 15, C.cream);
  text(g, "Dator: piltangenter eller WASD", x, y + 72, 15, C.cream);
  text(g, "Du skjuter automatiskt", x, y + 94, 15, C.cream);
  text(g, "TRYCK FÖR ATT STARTA", x, y + 140, 18, C.teal);
}

function upgradeCards(g: G, game: Game, view: View) {
  const { round } = game;
  box(g, 0, 0, view.width, view.height, "rgba(13,11,30,.8)");
  const wide = view.width > view.height;
  const cards = cardRects(view, round.offered.length);
  const top = cards[0]?.y ?? view.height / 2;
  text(g, "NY NIVÅ!", view.width / 2, top - 46, 30, C.gold);
  text(g, "Välj en uppgradering", view.width / 2, top - 20, 14, C.cream);
  round.offered.forEach((id, i) => {
    const upgrade = upgradeById(id);
    const r = cards[i]!;
    const colour = C[upgrade.colour];
    const middle = r.x + r.w / 2;
    const step = round.upgradeSteps[id] ?? 0;
    box(g, r.x, r.y, r.w, r.h, C.deep);
    g.strokeStyle = colour;
    g.lineWidth = 3;
    g.strokeRect(r.x, r.y, r.w, r.h);
    text(g, upgrade.name, middle, r.y + r.h / 2 - 12, wide ? 14 : 19, colour);
    text(g, upgrade.text, middle, r.y + r.h / 2 + 14, wide ? 11 : 13, C.cream);
    text(g, step ? `steg ${step + 1}` : "NY", middle, r.y + r.h - 10, 11, C.stone);
  });
}

function pauseScreen(g: G, view: View) {
  box(g, 0, 0, view.width, view.height, "rgba(13,11,30,.8)");
  text(g, "PAUS", view.width / 2, view.height / 2, 34, C.cream);
  text(g, "Tryck för att fortsätta", view.width / 2, view.height / 2 + 32, 15, C.teal);
}

function gameOver(g: G, game: Game, view: View) {
  const x = view.width / 2;
  const y = view.height / 2;
  box(g, 0, 0, view.width, view.height, "rgba(13,11,30,.84)");
  text(g, "GAME OVER", x, y - 70, 36, C.coral);
  text(g, `Du överlevde ${clock(game.round.time)}`, x, y - 22, 19, C.cream);
  text(g, `${game.round.kills} monster, nivå ${game.round.level}`, x, y + 6, 16, C.cream);
  text(g, `Rekord ${clock(game.bestTime)}`, x, y + 36, 16, C.gold);
  text(g, "Tryck för att spela igen", x, y + 90, 17, C.teal);
}

export function draw(g: G, scene: Scene, sprites: Sprites): void {
  const { game, view, effects, soundOn } = scene;
  g.setTransform(view.scale, 0, 0, view.scale, 0, 0);
  g.imageSmoothingEnabled = false;
  world(g, scene, sprites);
  if (game.screen === "title") {
    title(g, view, sprites);
    drawSoundButton(g, view, soundOn, true);
    return;
  }
  if (game.screen === "play") damageGlow(g, view, effects.glow);
  hud(g, scene);
  if (game.screen === "play") {
    drawSoundButton(g, view, soundOn, false);
    drawPauseButton(g, view);
  } else if (game.screen === "pick") {
    upgradeCards(g, game, view);
  } else if (game.screen === "pause") {
    pauseScreen(g, view);
    drawSoundButton(g, view, soundOn, true);
  } else {
    gameOver(g, game, view);
  }
}
