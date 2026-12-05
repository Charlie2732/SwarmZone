import type { GameEvent } from "../game/events";
import type { Vector } from "../game/state";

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
  colour: "pink" | "blue";
  life: number;
}

export interface Effects {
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
}

export const EFFECT = { maxParticles: 220, ringTime: 0.35, beamTime: 0.18, glowTime: 0.35, warningTime: 2, bannerTime: 2.5 };

export const createEffects = (): Effects => ({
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
});

function burst(fx: Effects, at: Vector, colour: ParticleColour, count: number, speed: number, rand: () => number): void {
  for (let i = 0; i < count; i++) {
    const angle = rand() * Math.PI * 2;
    const v = 30 + rand() * speed;
    fx.particles.push({ x: at.x, y: at.y, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v, life: 0.4, size: 3, colour });
  }
  if (fx.particles.length > EFFECT.maxParticles) fx.particles.splice(0, fx.particles.length - EFFECT.maxParticles);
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
        if (e.kind !== "boss") burst(fx, e, "cream", 7, 70, rand);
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

export function updateEffects(fx: Effects, dt: number): void {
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
}

export function shakeOffset(fx: Effects, rand: () => number): Vector {
  if (fx.shakeTime <= 0) return { x: 0, y: 0 };
  return { x: (rand() * 2 - 1) * fx.shakeStrength, y: (rand() * 2 - 1) * fx.shakeStrength };
}
