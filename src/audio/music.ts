import { dueSteps, frequency, SONGS, type Song, type SongName } from "./songs";

const VOLUME = 0.2;
const LOOKAHEAD = 0.15;

/** Plays the songs like an old console: two pulse voices, a triangle bass and noise drums. */
export function createMusic(audio: () => AudioContext | null) {
  let current: SongName | null = null;
  let output: GainNode | null = null;
  let position = 0;
  let nextTime = 0;
  let pulse: PeriodicWave;
  let noiseBuffer: AudioBuffer;

  function setUp(context: AudioContext) {
    // a pulse wave with a quarter duty cycle, the classic 8-bit lead
    const size = 32;
    const real = new Float32Array(size);
    const imaginary = new Float32Array(size);
    for (let n = 1; n < size; n++) {
      real[n] = Math.sin(n * Math.PI * 0.5) / n;
      imaginary[n] = (1 - Math.cos(n * Math.PI * 0.5)) / n;
    }
    pulse = context.createPeriodicWave(real, imaginary);
    noiseBuffer = context.createBuffer(1, context.sampleRate / 4, context.sampleRate);
    const samples = noiseBuffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  }

  function envelope(context: AudioContext, volume: number, start: number, length: number): GainNode {
    const gain = context.createGain();
    gain.gain.setValueAtTime(volume, start);
    gain.gain.setValueAtTime(volume, start + length * 0.6);
    gain.gain.linearRampToValueAtTime(0, start + length);
    gain.connect(output!);
    return gain;
  }

  function note(context: AudioContext, voice: string[], index: number, start: number, step: number, wave: "pulse" | "triangle", volume: number) {
    const pitch = frequency(voice[index]!);
    if (!pitch) return;
    let held = 1;
    while (voice[index + held] === "-") held++;
    const oscillator = context.createOscillator();
    if (wave === "pulse") oscillator.setPeriodicWave(pulse);
    else oscillator.type = wave;
    oscillator.frequency.value = pitch;
    oscillator.connect(envelope(context, volume, start, held * step * 0.95));
    oscillator.start(start);
    oscillator.stop(start + held * step);
  }

  function drum(context: AudioContext, kind: string, start: number) {
    if (kind === ".") return;
    if (kind === "k") {
      const oscillator = context.createOscillator();
      oscillator.type = "triangle";
      oscillator.frequency.setValueAtTime(160, start);
      oscillator.frequency.exponentialRampToValueAtTime(40, start + 0.1);
      oscillator.connect(envelope(context, 0.9, start, 0.11));
      oscillator.start(start);
      oscillator.stop(start + 0.12);
      return;
    }
    const source = context.createBufferSource();
    source.buffer = noiseBuffer;
    const filter = context.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = kind === "s" ? 1200 : 7000;
    const length = kind === "s" ? 0.11 : 0.03;
    source.connect(filter);
    filter.connect(envelope(context, kind === "s" ? 0.4 : 0.18, start, length));
    source.start(start);
    source.stop(start + length);
  }

  function playStep(context: AudioContext, song: Song, index: number, start: number, step: number) {
    note(context, song.lead, index, start, step, "pulse", 0.34);
    note(context, song.harmony, index, start, step, "pulse", 0.13);
    note(context, song.bass, index, start, step, "triangle", 0.75);
    drum(context, song.drums[index]!, start);
  }

  /** Cuts also the notes already scheduled. */
  function silence() {
    output?.disconnect();
    output = null;
  }

  return {
    /** Call every frame with the song that should be heard, or null for silence. */
    update(wanted: SongName | null) {
      const context = audio();
      if (!wanted || context?.state !== "running") {
        silence();
        return;
      }
      if (!noiseBuffer) setUp(context);
      if (wanted !== current) {
        silence();
        current = wanted;
        position = 0;
      }
      if (!output) {
        output = context.createGain();
        output.gain.value = VOLUME;
        output.connect(context.destination);
        nextTime = context.currentTime + 0.05;
      }
      const song = SONGS[wanted];
      const step = 60 / song.tempo / 4;
      const due = dueSteps(nextTime, context.currentTime, LOOKAHEAD, step);
      for (const start of due.times) {
        playStep(context, song, position, start, step);
        position = (position + 1) % song.lead.length;
      }
      nextTime = due.next;
    },
  };
}
