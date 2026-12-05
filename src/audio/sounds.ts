import { allowSound, createLimiter, type SoundName } from "./limiter";

const VOLUME = 0.6;

/** All sounds are synthesised here; the game has no audio files. */
export function createSounds(initiallyOn: boolean) {
  let on = initiallyOn;
  let context: AudioContext | null = null;
  let master: GainNode;
  let noiseBuffer: AudioBuffer;
  const limiter = createLimiter();

  function setUp() {
    context = new AudioContext();
    const compressor = context.createDynamicsCompressor();
    compressor.connect(context.destination);
    master = context.createGain();
    master.gain.value = on ? VOLUME : 0;
    master.connect(compressor);
    noiseBuffer = context.createBuffer(1, context.sampleRate, context.sampleRate);
    const samples = noiseBuffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  }

  function envelope(volume: number, start: number, length: number): GainNode {
    const gain = context!.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    gain.connect(master);
    return gain;
  }

  function tone(type: OscillatorType, from: number, to: number, length: number, volume: number, delay = 0) {
    const start = context!.currentTime + delay;
    const oscillator = context!.createOscillator();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(from, start);
    oscillator.frequency.exponentialRampToValueAtTime(to, start + length);
    oscillator.connect(envelope(volume, start, length));
    oscillator.start(start);
    oscillator.stop(start + length + 0.02);
  }

  function noise(from: number, to: number, length: number, volume: number, delay = 0) {
    const start = context!.currentTime + delay;
    const source = context!.createBufferSource();
    source.buffer = noiseBuffer;
    const filter = context!.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(from, start);
    filter.frequency.exponentialRampToValueAtTime(to, start + length);
    source.connect(filter);
    filter.connect(envelope(volume, start, length));
    source.start(start);
    source.stop(start + length + 0.02);
  }

  const notes = (type: OscillatorType, pitches: number[], spacing: number, length: number, volume: number, delay = 0) =>
    pitches.forEach((pitch, i) => tone(type, pitch, pitch, length, volume, delay + i * spacing));

  const recipes: Record<SoundName, () => void> = {
    shot: () => tone("square", 720, 330, 0.07, 0.045),
    hit: () => {
      noise(3500, 700, 0.06, 0.22);
      tone("square", 220, 110, 0.05, 0.07);
    },
    kill: () => {
      tone("triangle", 420, 55, 0.17, 0.3);
      noise(1800, 200, 0.13, 0.18);
    },
    crystal: () => tone("sine", 1250, 1900, 0.1, 0.1),
    damaged: () => {
      tone("sawtooth", 170, 65, 0.2, 0.35);
      noise(600, 100, 0.18, 0.25);
    },
    level: () => notes("square", [523, 659, 784, 1047], 0.085, 0.16, 0.14),
    upgrade: () => notes("sine", [660, 990], 0.07, 0.13, 0.25),
    blast: () => {
      noise(150, 2600, 0.4, 0.3);
      tone("sine", 140, 38, 0.42, 0.4);
    },
    bossArrived: () => {
      notes("sawtooth", [110, 104], 0.5, 0.45, 0.3);
      notes("square", [55, 52], 0.5, 0.45, 0.2);
    },
    bossDefeated: () => {
      noise(2200, 60, 0.9, 0.5);
      tone("sine", 220, 30, 0.8, 0.5);
      notes("square", [392, 523, 659, 784], 0.1, 0.25, 0.12, 0.3);
    },
    gameOver: () => notes("triangle", [392, 330, 262, 196], 0.24, 0.4, 0.3),
    rocket: () => {
      noise(300, 2200, 0.28, 0.16);
      tone("sawtooth", 90, 260, 0.25, 0.08);
    },
    explosion: () => {
      noise(1200, 80, 0.28, 0.35);
      tone("sine", 110, 40, 0.22, 0.3);
    },
    laser: () => {
      tone("sawtooth", 1800, 240, 0.2, 0.13);
      tone("sine", 2400, 900, 0.12, 0.1);
    },
    lightning: () => {
      notes("square", [1500, 320, 2100, 180], 0.035, 0.04, 0.09);
      noise(8000, 2000, 0.14, 0.2);
    },
    saw: () => {
      tone("sawtooth", 240, 520, 0.16, 0.1);
      tone("sawtooth", 520, 200, 0.18, 0.1, 0.15);
    },
    mine: () => tone("square", 190, 150, 0.08, 0.1),
    torch: () => noise(1500, 500, 0.2, 0.09),
    zap: () => tone("square", 1500, 700, 0.07, 0.07),
    bombPlaced: () => notes("triangle", [784, 988], 0.09, 0.14, 0.16),
    detonated: () => notes("sawtooth", [220, 165, 110, 82, 55], 0.07, 0.2, 0.24),
    windup: () => notes("square", [311, 415, 311, 415], 0.09, 0.1, 0.16),
    volley: () => tone("sawtooth", 300, 90, 0.28, 0.18),
    heart: () => notes("triangle", [988, 1319], 0.12, 0.2, 0.22),
    healed: () => notes("triangle", [523, 659, 784, 1047, 1319], 0.07, 0.16, 0.24),
    ice: () => tone("triangle", 1800, 900, 0.14, 0.13),
    flame: () => tone("sawtooth", 260, 90, 0.18, 0.1),
    shield: () => notes("square", [330, 660, 990], 0.05, 0.12, 0.14),
    super: () => notes("square", [392, 523, 659, 784, 1047, 1319], 0.05, 0.14, 0.18),
    leech: () => tone("triangle", 420, 840, 0.14, 0.1),
    award: () => notes("triangle", [659, 880, 1319], 0.08, 0.18, 0.2),
    unlocked: () => notes("square", [392, 523, 659, 784, 659, 784, 1047, 1319], 0.1, 0.2, 0.18),
    victory: () => {
      notes("square", [523, 523, 523, 659, 784, 659, 784, 1047], 0.13, 0.22, 0.18);
      notes("triangle", [262, 330, 392, 523], 0.26, 0.4, 0.3);
    },
  };

  return {
    context: (): AudioContext | null => context,
    /** Browsers allow sound only after a tap or key press. */
    unlock() {
      try {
        if (!context) setUp();
        if (context!.state !== "running" && !document.hidden) void context!.resume().catch(() => {});
      } catch {
        context = null; // no audio on this device: play on silently
      }
    },
    play(name: SoundName) {
      if (!on || context?.state !== "running") return;
      if (allowSound(limiter, name, context.currentTime)) recipes[name]();
    },
    setOn(value: boolean) {
      on = value;
      if (context) master.gain.value = on ? VOLUME : 0;
    },
    suspend() {
      void context?.suspend().catch(() => {});
    },
  };
}
