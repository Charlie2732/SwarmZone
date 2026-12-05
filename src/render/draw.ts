import { ARMS, WEAPON_IDS } from "../game/arms";
import { lockedWeapons, type Game } from "../game/screens";
import type { Round, Vector, View } from "../game/state";
import { ARSENAL, ORBS, STAGES } from "../game/tuning";
import { describeChoice } from "../game/upgrades";
import { orbPosition } from "../game/weapons";
import { STICK, type Stick } from "../input/movement";
import { EFFECT, type Effects } from "./effects";
import { cardRects, gridRects, musicButton, pauseButton, soundButton, type Rect } from "./layout";
import { COLOURS as C, type Sprites } from "./sprites";

export interface Scene {
  game: Game;
  view: View & { scale: number };
  effects: Effects;
  stick: Stick | null;
  soundOn: boolean;
  musicOn: boolean;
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
    const looks = m.kind === "boss" ? sprites.bosses[(round.stage - 1) % sprites.bosses.length]! : sprites[m.kind];
    const image = looks[m.flash > 0 ? "hit" : "normal"];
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

function mines(g: G, round: Round) {
  for (const m of round.mines) {
    circle(g, m.x, m.y, 7, C.green, true);
    circle(g, m.x, m.y, 5, C.ink, true);
    box(g, m.x - 2, m.y - 2, 4, 4, m.age < ARSENAL.mine.armTime ? C.stone : C.coral);
  }
}

function beams(g: G, effects: Effects) {
  g.lineJoin = "round";
  g.lineCap = "round";
  for (const beam of effects.beams) {
    g.globalAlpha = beam.life / EFFECT.beamTime;
    for (const [width, colour] of [[beam.width * 2, C[beam.colour]], [Math.max(1.5, beam.width * 0.6), C.cream]] as const) {
      g.strokeStyle = colour;
      g.lineWidth = width;
      g.beginPath();
      beam.points.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
      g.stroke();
    }
    g.globalAlpha = 1;
  }
}

function rocketsAndBlades(g: G, round: Round) {
  for (const r of round.rockets) {
    g.save();
    g.translate(r.x, r.y);
    g.rotate(r.angle);
    box(g, -12, -2, 5, 4, C.gold);
    box(g, -7, -4, 13, 8, C.cream);
    box(g, 6, -3, 4, 6, C.coral);
    box(g, -7, -6, 4, 12, C.coral);
    g.restore();
  }
  for (const b of round.blades) {
    g.save();
    g.translate(b.x, b.y);
    g.rotate(b.age * 18);
    box(g, -12, -3, 24, 6, C.teal);
    box(g, -3, -12, 6, 24, C.teal);
    circle(g, 0, 0, 7, C.cream, true);
    circle(g, 0, 0, 2, C.ink, true);
    g.restore();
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
  mines(g, round);
  for (const ring of effects.rings) {
    const left = ring.life / EFFECT.ringTime;
    const at = ring.colour ? ring : player;
    const colour = ring.colour ? C.coral : C.violet;
    g.globalAlpha = left;
    circle(g, at.x, at.y, ring.radius * (1 - left * 0.8), colour, false);
    circle(g, at.x, at.y, ring.radius * (1 - left * 0.8) * 0.85, ring.colour ? C.gold : colour, false);
    g.globalAlpha = 1;
  }
  monsters(g, round, sprites);
  beams(g, effects);
  rocketsAndBlades(g, round);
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
  text(g, `BANA ${round.stage}/${STAGES.count}`, 12, 70, 14, C.cream, "left");
  if (effects.stageBanner > 0 && effects.bossWarning <= 0 && game.screen === "play") {
    g.globalAlpha = Math.min(1, effects.stageBanner * 2);
    text(g, `BANA ${effects.stage}`, W / 2, view.height * 0.27, 40, C.gold);
    g.globalAlpha = 1;
  }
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
  if (label) buttonLabel(g, r, "LJUD", soundOn);
}

function buttonLabel(g: G, r: Rect, name: string, on: boolean) {
  text(g, name, r.x + r.w / 2, r.y + r.h + 13, 10, C.stone);
  text(g, on ? "PÅ" : "AV", r.x + r.w / 2, r.y + r.h + 25, 10, C.stone);
}

function drawMusicButton(g: G, view: View, musicOn: boolean, label: boolean) {
  const r = musicButton(view);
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
  text(g, `${STAGES.count} banor, ${STAGES.count} bossar`, x, y + 28, 13, C.coral);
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

function frame(g: G, r: Rect, colour: string) {
  box(g, r.x, r.y, r.w, r.h, C.deep);
  g.strokeStyle = colour;
  g.lineWidth = 3;
  g.strokeRect(r.x, r.y, r.w, r.h);
}

/** Starting weapon (all six, locked ones greyed) or the unlock after a boss (locked ones only). */
function weaponCards(g: G, game: Game, view: View) {
  const unlocking = game.screen === "unlock";
  const ids = unlocking ? lockedWeapons(game) : WEAPON_IDS;
  const cards = gridRects(view, ids.length);
  const top = cards[0]?.y ?? view.height / 2;
  box(g, 0, 0, view.width, view.height, "rgba(13,11,30,.88)");
  text(g, unlocking ? "NYTT VAPEN!" : "VÄLJ VAPEN", view.width / 2, top - 38, 28, C.gold);
  text(g, unlocking ? "Välj ett att låsa upp" : "Besegra bossar för att låsa upp fler", view.width / 2, top - 16, 12, C.cream);
  const small = view.width > view.height;
  ids.forEach((id, i) => {
    const r = cards[i]!;
    const open = unlocking || game.unlocked.includes(id);
    const { name, text: description, colour } = ARMS[id];
    const middle = r.x + r.w / 2;
    const marked = !unlocking && id === game.lastWeapon;
    frame(g, r, open ? C[colour] : C.deep);
    if (marked) {
      g.strokeStyle = C.cream;
      g.lineWidth = 2;
      g.strokeRect(r.x + 4, r.y + 4, r.w - 8, r.h - 8);
    }
    text(g, name, middle, r.y + r.h / 2 - 4, small ? 15 : 17, open ? C[colour] : C.stone);
    text(g, open ? description : "LÅST", middle, r.y + r.h / 2 + 16, 11, open ? C.cream : C.stone);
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
  text(g, `Bana ${game.round.stage}, ${game.round.kills} monster, nivå ${game.round.level}`, x, y + 6, 15, C.cream);
  text(g, `Rekord ${clock(game.bestTime)}`, x, y + 36, 16, C.gold);
  text(g, "Tryck för att spela igen", x, y + 90, 17, C.teal);
}

function victory(g: G, game: Game, view: View) {
  const x = view.width / 2;
  const y = view.height / 2;
  box(g, 0, 0, view.width, view.height, "rgba(13,11,30,.86)");
  text(g, "DU VANN!", x, y - 70, 40, C.gold);
  text(g, `Alla ${STAGES.count} bossar besegrade`, x, y - 28, 17, C.teal);
  text(g, `Tid ${clock(game.round.time)}`, x, y + 2, 19, C.cream);
  text(g, `${game.round.kills} monster, nivå ${game.round.level}`, x, y + 32, 16, C.cream);
  text(g, "Tryck för att spela igen", x, y + 90, 17, C.teal);
}

export function draw(g: G, scene: Scene, sprites: Sprites): void {
  const { game, view, effects, soundOn, musicOn } = scene;
  g.setTransform(view.scale, 0, 0, view.scale, 0, 0);
  g.imageSmoothingEnabled = false;
  world(g, scene, sprites);
  if (game.screen === "title") {
    title(g, view, sprites);
    drawSoundButton(g, view, soundOn, true);
    drawMusicButton(g, view, musicOn, true);
    return;
  }
  if (game.screen === "arm") {
    weaponCards(g, game, view);
    return;
  }
  if (game.screen === "play") damageGlow(g, view, effects.glow);
  hud(g, scene);
  if (game.screen === "play") {
    drawSoundButton(g, view, soundOn, false);
    drawMusicButton(g, view, musicOn, false);
    drawPauseButton(g, view);
  } else if (game.screen === "pick") {
    upgradeCards(g, game, view);
  } else if (game.screen === "unlock") {
    weaponCards(g, game, view);
  } else if (game.screen === "pause") {
    pauseScreen(g, view);
    drawSoundButton(g, view, soundOn, true);
    drawMusicButton(g, view, musicOn, true);
  } else if (game.screen === "won") {
    victory(g, game, view);
  } else {
    gameOver(g, game, view);
  }
}
