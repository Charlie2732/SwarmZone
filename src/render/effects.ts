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
}

export interface Effects {
  particles: Particle[];
  rings: Ring[];
  shakeTime: number;
  shakeStrength: number;
  damageShakeWait: number;
  /** Red glow at the screen edges, in seconds left. */
  glow: number;
  bossWarning: number;
}

export const EFFECT = { maxParticles: 220, ringTime: 0.35, glowTime: 0.35, warningTime: 2 };

export const createEffects = (): Effects => ({
  particles: [],
  rings: [],
  shakeTime: 0,
  shakeStrength: 0,
  damageShakeWait: 0,
  glow: 0,
  bossWarning: 0,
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
        fx.rings.push({ x: e.x, y: e.y, radius: e.radius, life: EFFECT.ringTime });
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
  fx.particles = fx.particles.filter((p) => p.life > 0);
  fx.rings = fx.rings.filter((r) => r.life > 0);
  fx.shakeTime = Math.max(0, fx.shakeTime - dt);
  fx.damageShakeWait = Math.max(0, fx.damageShakeWait - dt);
  fx.glow = Math.max(0, fx.glow - dt);
  fx.bossWarning = Math.max(0, fx.bossWarning - dt);
}

export function shakeOffset(fx: Effects, rand: () => number): Vector {
  if (fx.shakeTime <= 0) return { x: 0, y: 0 };
  return { x: (rand() * 2 - 1) * fx.shakeStrength, y: (rand() * 2 - 1) * fx.shakeStrength };
}
