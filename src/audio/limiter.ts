import type { GameEvent } from "../game/events";

/** Shortest repeat interval, highest number of simultaneous copies and length, per sound. */
export const SOUND_RULES = {
  shot: { gap: 0.09, voices: 2, length: 0.08 },
  hit: { gap: 0.05, voices: 3, length: 0.07 },
  kill: { gap: 0.06, voices: 4, length: 0.18 },
  crystal: { gap: 0.05, voices: 3, length: 0.12 },
  damaged: { gap: 0.35, voices: 1, length: 0.2 },
  level: { gap: 0.2, voices: 1, length: 0.5 },
  upgrade: { gap: 0.1, voices: 1, length: 0.2 },
  blast: { gap: 0.3, voices: 2, length: 0.45 },
  bossArrived: { gap: 0.5, voices: 2, length: 1.1 },
  bossDefeated: { gap: 0.3, voices: 2, length: 1 },
  gameOver: { gap: 1, voices: 1, length: 1.2 },
  rocket: { gap: 0.15, voices: 2, length: 0.3 },
  explosion: { gap: 0.1, voices: 3, length: 0.3 },
  laser: { gap: 0.15, voices: 2, length: 0.22 },
  lightning: { gap: 0.15, voices: 2, length: 0.2 },
  saw: { gap: 0.2, voices: 2, length: 0.35 },
  mine: { gap: 0.2, voices: 1, length: 0.1 },
  torch: { gap: 0.18, voices: 2, length: 0.22 },
  zap: { gap: 0.2, voices: 2, length: 0.09 },
  bombPlaced: { gap: 1, voices: 1, length: 0.3 },
  detonated: { gap: 0.5, voices: 1, length: 0.5 },
  victory: { gap: 1, voices: 1, length: 1.8 },
  windup: { gap: 0.4, voices: 1, length: 0.5 },
  volley: { gap: 0.2, voices: 2, length: 0.3 },
  heart: { gap: 1, voices: 1, length: 0.5 },
  healed: { gap: 0.2, voices: 1, length: 0.5 },
  ice: { gap: 0.2, voices: 2, length: 0.2 },
  flame: { gap: 0.2, voices: 2, length: 0.2 },
  shield: { gap: 1, voices: 1, length: 0.35 },
  super: { gap: 1, voices: 1, length: 0.6 },
  leech: { gap: 0.3, voices: 1, length: 0.2 },
  award: { gap: 0.4, voices: 1, length: 0.5 },
  unlocked: { gap: 1, voices: 1, length: 1.2 },
};

export type SoundName = keyof typeof SOUND_RULES;

export const SOUND_NAMES = Object.keys(SOUND_RULES) as SoundName[];

export function soundFor(event: GameEvent): SoundName | null {
  // a boss has its own sound when it dies
  if (event.type === "kill" && event.kind === "boss") return null;
  if (event.type === "stage") return "level";
  return event.type;
}

/** When each recently played sound started. Every sound has its own budget. */
export type Limiter = Partial<Record<SoundName, number[]>>;

export const createLimiter = (): Limiter => ({});

export function allowSound(limiter: Limiter, name: SoundName, now: number): boolean {
  const rule = SOUND_RULES[name];
  const playing = (limiter[name] ?? []).filter((started) => now - started < rule.length);
  limiter[name] = playing;
  const last = playing[playing.length - 1];
  if (playing.length >= rule.voices || (last !== undefined && now - last < rule.gap)) return false;
  playing.push(now);
  return true;
}
