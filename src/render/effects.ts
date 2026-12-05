import { AWARDS } from "../game/awards";
import type { GameEvent } from "../game/events";
import type { Vector } from "../game/state";
import { BOSS_COLOURS, MONSTER_COLOURS } from "./art";

export type ParticleColour = "cream" | "coral" | "gold";

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  size: number;
  colour: ParticleColour;
}

export interface Ring {
  x: number;
  y: number;
  radius: number;
  life: number;
  /** Set for explosions, which stay where they happened; a shock wave follows the player. */
  colour?: "coral";
  /** The ground slam is heavier than the ordinary shock wave. */
  heavy?: true;
}

/** A short-lived line: a laser beam or a lightning bolt. */
export interface Beam {
  points: Vector[];
  width: number;
  colour: "pink" | "blue" | "green";
  life: number;
}

/** A piece of a burst monster. */
export interface Chunk {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  spin: number;
  size: number;
  life: number;
  colour: string;
}

/** What is left on the ground where something died. */
export interface Splat {
  x: number;
  y: number;
  radius: number;
  turn: number;
  life: number;
  colour: string;
}

export interface Puff {
  x: number;
  y: number;
  life: number;
}

/** A tongue of fire on its way out of the flamethrower. */
export interface Ember {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

export interface Effects {
  embers: Ember[];
  /** Seconds left of the flash and the word after the bomb of a stage. */
  boomTime: number;
  chunks: Chunk[];
  splats: Splat[];
  puffs: Puff[];
  /** Where the runner last raised dust. */
  stepFrom: Vector | null;
  particles: Particle[];
  rings: Ring[];
  beams: Beam[];
  shakeTime: number;
  shakeStrength: number;
  damageShakeWait: number;
  /** Red glow at the screen edges, in seconds left. */
  glow: number;
  bossWarning: number;
  /** The stage being announced and the seconds left of it. */
  stage: number;
  stageBanner: number;
  /** New awards and the like, shown for a moment. */
  notices: { text: string; life: number }[];
}

export const EFFECT = { boomTime: 0.9, chunkTime: 0.55, maxChunks: 150, splatTime: 5, maxSplats: 40, puffTime: 0.4, maxPuffs: 14, stride: 16, maxParticles: 220, ringTime: 0.35, beamTime: 0.18, glowTime: 0.35, warningTime: 2, bannerTime: 2.5, noticeTime: 3.5, maxNotices: 3, emberTime: 0.4, maxEmbers: 320, embersPerPuff: 22 };

export const createEffects = (): Effects => ({
  embers: [],
  boomTime: 0,
  chunks: [],
  splats: [],
  puffs: [],
  stepFrom: null,
  particles: [],
  rings: [],
  beams: [],
  shakeTime: 0,
  shakeStrength: 0,
  damageShakeWait: 0,
  glow: 0,
  bossWarning: 0,
  stage: 1,
  stageBanner: 0,
  notices: [],
});

function burst(fx: Effects, at: Vector, colour: ParticleColour, count: number, speed: number, rand: () => number): void {
  for (let i = 0; i < count; i++) {
    const angle = rand() * Math.PI * 2;
    const v = 30 + rand() * speed;
    fx.particles.push({ x: at.x, y: at.y, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v, life: 0.4, size: 3, colour });
  }
  if (fx.particles.length > EFFECT.maxParticles) fx.particles.splice(0, fx.particles.length - EFFECT.maxParticles);
}

const newest = <T>(list: T[], most: number) => {
  if (list.length > most) list.splice(0, list.length - most);
};

function shatter(fx: Effects, at: Vector, colour: string, count: number, size: number, rand: () => number): void {
  for (let i = 0; i < count; i++) {
    const angle = ((i + rand()) / count) * Math.PI * 2;
    const v = 60 + rand() * 110;
    fx.chunks.push({ x: at.x, y: at.y, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v, angle, spin: (rand() - 0.5) * 18, size: size * (0.6 + rand() * 0.8), life: EFFECT.chunkTime, colour });
  }
  newest(fx.chunks, EFFECT.maxChunks);
}

function stain(fx: Effects, at: Vector, colour: string, radius: number, rand: () => number): void {
  fx.splats.push({ x: at.x, y: at.y + radius * 0.5, radius, turn: rand() * 6, life: EFFECT.splatTime, colour });
  newest(fx.splats, EFFECT.maxSplats);
}

function shake(fx: Effects, strength: number, time: number): void {
  // a weaker shake never cuts a stronger one short
  if (fx.shakeTime > 0 && fx.shakeStrength > strength) return;
  fx.shakeStrength = strength;
  fx.shakeTime = time;
}

export function applyEvents(fx: Effects, events: readonly GameEvent[], rand: () => number): void {
  for (const e of events) {
    switch (e.type) {
      case "hit":
        burst(fx, e, "gold", 2, 40, rand);
        break;
      case "kill":
        if (e.kind !== "boss") {
          const colour = MONSTER_COLOURS[e.kind][e.tier]!;
          burst(fx, e, "cream", 4, 70, rand);
          shatter(fx, e, colour, e.kind === "tank" ? 10 : 7, e.kind === "tank" ? 6 : 5, rand);
          stain(fx, e, colour, e.kind === "tank" ? 15 : 11, rand);
        } else {
          const colour = BOSS_COLOURS[(fx.stage - 1) % BOSS_COLOURS.length]!;
          shatter(fx, e, colour, 36, 10, rand);
          stain(fx, e, colour, 42, rand);
        }
        break;
      case "damaged":
        fx.glow = EFFECT.glowTime;
        if (fx.damageShakeWait <= 0) {
          fx.damageShakeWait = 0.5;
          shake(fx, 3, 0.15);
        }
        break;
      case "blast":
        fx.rings.push({ x: e.x, y: e.y, radius: e.radius, life: EFFECT.ringTime, ...(e.slam && { heavy: true }) });
        if (e.slam) {
          burst(fx, e, "gold", 36, 260, rand);
          shake(fx, 4, 0.2);
        }
        break;
      case "explosion":
        fx.rings.push({ x: e.x, y: e.y, radius: e.radius, life: EFFECT.ringTime, colour: "coral" });
        burst(fx, e, "coral", 8, 90, rand);
        break;
      case "laser":
        fx.beams.push({ points: [{ x: e.x, y: e.y }, { x: e.toX, y: e.toY }], width: e.width, colour: "pink", life: EFFECT.beamTime });
        break;
      case "lightning": {
        // a jagged line between each pair of struck points
        const points: Vector[] = [];
        e.points.forEach((p, i) => {
          const from = e.points[i - 1];
          if (from) points.push({ x: (from.x + p.x) / 2 + (rand() - 0.5) * 24, y: (from.y + p.y) / 2 + (rand() - 0.5) * 24 });
          points.push(p);
        });
        fx.beams.push({ points, width: 3, colour: "blue", life: EFFECT.beamTime });
        break;
      }
      case "leech":
        fx.beams.push({ points: [{ x: e.x, y: e.y }, { x: e.toX, y: e.toY }], width: 2, colour: "green", life: EFFECT.beamTime });
        break;
      case "award":
      case "unlocked":
        fx.notices.push({ text: e.type === "award" ? `★ ${AWARDS[e.id].name}` : "VEX ÄR UPPLÅST!", life: EFFECT.noticeTime });
        newest(fx.notices, EFFECT.maxNotices);
        break;
      case "torch":
        for (let i = 0; i < EFFECT.embersPerPuff; i++) {
          const angle = e.angle + (rand() * 2 - 1) * e.spread;
          const speed = (e.range / EFFECT.emberTime) * (0.3 + rand() * 0.7);
          const late = rand() * 0.1;
          fx.embers.push({ x: e.x + Math.cos(angle) * 12, y: e.y + Math.sin(angle) * 12, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: EFFECT.emberTime - late });
        }
        newest(fx.embers, EFFECT.maxEmbers);
        break;
      case "zap":
        fx.beams.push({ points: [{ x: e.x, y: e.y }, { x: e.toX, y: e.toY }], width: 1.5, colour: "blue", life: EFFECT.beamTime * 0.7 });
        break;
      case "detonated":
        fx.boomTime = EFFECT.boomTime;
        shake(fx, 10, 0.6);
        break;
      case "stage":
        fx.stage = e.stage;
        fx.stageBanner = EFFECT.bannerTime;
        break;
      case "bossArrived":
        fx.bossWarning = EFFECT.warningTime;
        break;
      case "bossDefeated":
        burst(fx, e, "coral", 60, 140, rand);
        burst(fx, e, "gold", 30, 100, rand);
        shake(fx, 9, 0.6);
        break;
    }
  }
}

/** Dust where a runner has been. A jump to a new place raises none. */
function raiseDust(fx: Effects, runner: Vector): void {
  const from = fx.stepFrom;
  const gone = from ? Math.hypot(runner.x - from.x, runner.y - from.y) : Infinity;
  if (gone < EFFECT.stride) return;
  if (gone < EFFECT.stride * 4) fx.puffs.push({ x: from!.x, y: from!.y + 18, life: EFFECT.puffTime });
  fx.stepFrom = { x: runner.x, y: runner.y };
  newest(fx.puffs, EFFECT.maxPuffs);
}

export function updateEffects(fx: Effects, dt: number, runner?: Vector): void {
  for (const c of fx.chunks) {
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    const slow = Math.max(0, 1 - 3.5 * dt);
    c.vx *= slow;
    c.vy *= slow;
    c.angle += c.spin * dt;
    c.life -= dt;
  }
  for (const e of fx.embers) {
    e.x += e.vx * dt;
    e.y += e.vy * dt;
    e.life -= dt;
  }
  fx.embers = fx.embers.filter((e) => e.life > 0);
  for (const s of fx.splats) s.life -= dt;
  for (const p of fx.puffs) p.life -= dt;
  fx.chunks = fx.chunks.filter((c) => c.life > 0);
  fx.splats = fx.splats.filter((s) => s.life > 0);
  fx.puffs = fx.puffs.filter((p) => p.life > 0);
  if (runner) raiseDust(fx, runner);
  for (const p of fx.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
  }
  for (const r of fx.rings) r.life -= dt;
  for (const b of fx.beams) b.life -= dt;
  fx.beams = fx.beams.filter((b) => b.life > 0);
  fx.particles = fx.particles.filter((p) => p.life > 0);
  fx.rings = fx.rings.filter((r) => r.life > 0);
  fx.shakeTime = Math.max(0, fx.shakeTime - dt);
  fx.damageShakeWait = Math.max(0, fx.damageShakeWait - dt);
  fx.glow = Math.max(0, fx.glow - dt);
  fx.bossWarning = Math.max(0, fx.bossWarning - dt);
  fx.stageBanner = Math.max(0, fx.stageBanner - dt);
  fx.boomTime = Math.max(0, fx.boomTime - dt);
  for (const n of fx.notices) n.life -= dt;
  fx.notices = fx.notices.filter((n) => n.life > 0);
}

export function shakeOffset(fx: Effects, rand: () => number): Vector {
  if (fx.shakeTime <= 0) return { x: 0, y: 0 };
  return { x: (rand() * 2 - 1) * fx.shakeStrength, y: (rand() * 2 - 1) * fx.shakeStrength };
}
