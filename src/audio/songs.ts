import type { Screen } from "../game/screens";

/**
 * Original tunes for this game. Every token is a sixteenth note: a note name starts a note,
 * "-" holds it and "." is silence. Drums: k kick, s snare, h hi-hat.
 */
export interface Song {
  /** "chip" sounds like an old console, "synth" like synthwave. */
  style: "chip" | "synth";
  tempo: number;
  lead: string[];
  harmony: string[];
  bass: string[];
  drums: string[];
  /** A short melody that is not repeated. */
  once?: true;
}

const bars = (...lines: string[]) => lines.flatMap((line) => line.trim().split(/\s+/));
const times = (line: string, count: number) => Array<string>(count).fill(line).join(" ");

// bright and driving
const arpeggio = (low: string, mid: string, high: string) => times(`${low} ${mid} ${high} ${mid}`, 4);
const gallop = (root: string) => times(`${root}2 . ${root}2 ${root}3 . ${root}2 ${root}3 .`, 2);

const action: Song = {
  style: "chip",
  tempo: 150,
  lead: bars(
    "A4 . C5 . E5 - D5 C5 . A4 C5 . D5 - E5 .",
    "F5 - . E5 C5 . A4 . C5 D5 . C5 A4 - . .",
    "G4 . B4 . D5 - E5 D5 . B4 D5 . G5 - F5 .",
    "E5 - - . B4 . D5 . E5 - D5 B4 G4 . B4 .",
    "A5 - . G5 E5 . C5 . E5 G5 . A5 - G5 E5 .",
    "F5 . A5 . C6 - A5 F5 . E5 F5 . C5 - . .",
    "D5 . G5 . B5 - A5 G5 . D5 G5 . B5 - D6 .",
    "C6 - B5 . G#5 - E5 . B5 - G#5 . E5 D5 C5 B4",
  ),
  harmony: bars(
    arpeggio("C4", "E4", "A4"), arpeggio("C4", "F4", "A4"), arpeggio("D4", "G4", "B4"), arpeggio("B3", "E4", "G4"),
    arpeggio("C4", "E4", "A4"), arpeggio("C4", "F4", "A4"), arpeggio("D4", "G4", "B4"), arpeggio("B3", "E4", "G#4"),
  ),
  bass: bars(gallop("A"), gallop("F"), gallop("G"), gallop("E"), gallop("A"), gallop("F"), gallop("G"), gallop("E")),
  drums: bars(times("k . h . s . h k . k h . s . h h", 8)),
};

// darker and harder, for boss fights
const stabs = (note: string) => times(`. . ${note} . . . ${note} .`, 2);
const prowl = (root: string, fifth: string) => `${root}2 ${root}2 . ${root}3 . ${root}2 ${root}3 . ${root}2 ${root}2 . ${root}3 . ${root}2 ${fifth}2 ${root}3`;

const boss: Song = {
  style: "chip",
  tempo: 140,
  lead: bars(
    "D5 - - - . . A4 . D5 . F5 - E5 - D5 .",
    "A5 - - - G5 - F5 - E5 . F5 . D5 - . .",
    "A#4 - - . D5 . F5 . A#5 - A5 - F5 . D5 .",
    "C5 - E5 - G5 - A#5 - A5 - G5 - E5 . C5 .",
    "D6 - - . A5 . F5 . D5 F5 A5 . D6 - C6 .",
    "A#5 - A5 . G5 - D5 . G5 - A5 . A#5 - D6 .",
    "F5 . A#5 . D6 - - . C6 . A#5 . A5 . F5 .",
    "E5 - A5 - C#6 - - - E6 - C#6 - A5 . E5 .",
  ),
  harmony: bars(stabs("F4"), stabs("F4"), stabs("D4"), stabs("E4"), stabs("F4"), stabs("A#3"), stabs("D4"), stabs("C#4")),
  bass: bars(
    prowl("D", "A"), prowl("D", "A"), prowl("A#", "F"), prowl("C", "G"),
    prowl("D", "A"), prowl("G", "D"), prowl("A#", "F"), prowl("A", "E"),
  ),
  drums: bars(times("k . h h s . h k k . k h s . h s", 8)),
};

// synthwave on the theme of the first tune: its first four bars, then a new answer
const sweep = (low: string, mid: string, high: string, top: string) => times(`${low} . ${mid} . ${high} . ${top} . ${high} . ${mid} . ${low} . ${high} .`, 1);
const pump = (root: string) => times(`${root}1 . ${root}2 . ${root}1 . ${root}2 .`, 2);

const synth: Song = {
  style: "synth",
  tempo: 112,
  lead: [
    ...action.lead.slice(0, 64),
    ...bars(
      "E5 - - - - - A5 - - - G5 - E5 - - -",
      "F5 - - - - - C6 - - - A5 - F5 - - -",
      "G5 - - - D5 - - - B5 - - - A5 - G5 -",
      "G#5 - - - - - - - E5 - - - B4 - - -",
    ),
  ],
  harmony: bars(
    sweep("A3", "C4", "E4", "A4"), sweep("F3", "A3", "C4", "F4"), sweep("G3", "B3", "D4", "G4"), sweep("E3", "G3", "B3", "E4"),
    sweep("A3", "C4", "E4", "A4"), sweep("F3", "A3", "C4", "F4"), sweep("G3", "B3", "D4", "G4"), sweep("E3", "G#3", "B3", "E4"),
  ),
  bass: bars(pump("A"), pump("F"), pump("G"), pump("E"), pump("A"), pump("F"), pump("G"), pump("E")),
  drums: bars(times("k . h . s . h . k . h . s . h h", 8)),
};

/** Eight bars of the same shape over changing chords. */
const rolling = (low: string, mid: string, high: string) => times(`${low} ${mid} ${high} ${mid}`, 4);
const bounce = (root: string, fifth: string) => times(`${root}2 . ${root}3 . ${fifth}2 . ${root}3 .`, 2);

// bright and bouncing, for the desert and the jungle
const adventure: Song = {
  style: "chip",
  tempo: 158,
  lead: bars(
    "C5 . E5 G5 . C6 - . B5 . G5 . E5 - . .",
    "D5 . G5 B5 . D6 - . C6 . B5 . G5 - . .",
    "A4 . C5 E5 . A5 - . G5 . E5 . C5 D5 E5 .",
    "F5 - - . A5 . G5 F5 . E5 . D5 C5 - . .",
    "E5 E5 . G5 . E5 C5 . G5 - A5 - G5 . E5 .",
    "D5 D5 . G5 . D5 B4 . D5 - E5 - D5 . B4 .",
    "A5 . F5 . C6 - A5 . F5 . A5 . C6 . D6 .",
    "B5 - - - G5 - - . D5 E5 F5 G5 A5 B5 D6 .",
  ),
  harmony: bars(
    rolling("E4", "G4", "C5"), rolling("D4", "G4", "B4"), rolling("C4", "E4", "A4"), rolling("C4", "F4", "A4"),
    rolling("E4", "G4", "C5"), rolling("D4", "G4", "B4"), rolling("C4", "F4", "A4"), rolling("D4", "G4", "B4"),
  ),
  bass: bars(bounce("C", "G"), bounce("G", "D"), bounce("A", "E"), bounce("F", "C"), bounce("C", "G"), bounce("G", "D"), bounce("F", "C"), bounce("G", "D")),
  drums: bars(times("k . h h s . h . k k h . s . h h", 8)),
};

// slow, wide and uneasy, for the moon and the mushroom forest
const drift = (low: string, mid: string, high: string) => `${low} - . ${mid} - . ${high} - . ${mid} - . ${high} - ${mid} -`;
const slow = (root: string) => `${root}1 - - - - - ${root}2 - ${root}1 - - - ${root}2 - . .`;

const mystic: Song = {
  style: "synth",
  tempo: 96,
  lead: bars(
    "E5 - - - - - - - B5 - - - A5 - G5 -",
    "G5 - - - - - E5 - - - C5 - - - . .",
    "A5 - - - - - - - C6 - - - B5 - A5 -",
    "F#5 - - - - - - - D#5 - - - B4 - . .",
    "G5 - - - B5 - - - E6 - - - D6 - B5 -",
    "A5 - - - - - F5 - - - C6 - - - A5 -",
    "G5 - - - E5 - - - C5 - - - E5 - G5 -",
    "F#5 - - - - - - - B5 - - - - - . .",
  ),
  harmony: bars(
    drift("E3", "G3", "B3"), drift("C3", "E3", "G3"), drift("A3", "C4", "E4"), drift("B3", "D#4", "F#4"),
    drift("E3", "G3", "B3"), drift("F3", "A3", "C4"), drift("C3", "E3", "G3"), drift("B3", "D#4", "F#4"),
  ),
  bass: bars(slow("E"), slow("C"), slow("A"), slow("B"), slow("E"), slow("F"), slow("C"), slow("B")),
  drums: bars(times("k . . h . . h . s . . h . k h .", 8)),
};

// fast and threatening, for the last three stages
const hammer = (root: string) => times(`${root}2 ${root}2 ${root}3 ${root}2 ${root}2 ${root}3 ${root}2 ${root}3`, 2);

const finale: Song = {
  style: "chip",
  tempo: 172,
  lead: bars(
    "C5 . C5 D#5 . C5 G5 - F#5 . G5 . D#5 . C5 .",
    "C5 . C5 D#5 . G5 C6 - A#5 . G5 . F5 D#5 D5 .",
    "G#5 - . G5 D#5 . C5 . D#5 G#5 . C6 - A#5 G#5 .",
    "A#5 - . F5 D5 . A#4 . D5 F5 . A#5 - D6 - .",
    "C6 - - . G5 . D#5 . C6 . D6 . D#6 - D6 C6",
    "G#5 . F5 . C5 . F5 G#5 C6 - G#5 . F5 - . .",
    "D#6 - C6 . G#5 . D#5 . G#5 C6 . D#6 - F6 - .",
    "D6 - B5 . G5 . D5 . G5 B5 D6 . F6 D#6 D6 B5",
  ),
  harmony: bars(
    rolling("C4", "D#4", "G4"), rolling("C4", "D#4", "G4"), rolling("C4", "D#4", "G#4"), rolling("D4", "F4", "A#4"),
    rolling("C4", "D#4", "G4"), rolling("C4", "F4", "G#4"), rolling("C4", "D#4", "G#4"), rolling("B3", "D4", "G4"),
  ),
  bass: bars(hammer("C"), hammer("C"), hammer("G#"), hammer("A#"), hammer("C"), hammer("F"), hammer("G#"), hammer("G")),
  drums: bars(times("k h s h k k s h k h s h k k s s", 8)),
};

// a fanfare; the rests at the start leave room for the sound of winning
const victory: Song = {
  style: "chip",
  tempo: 140,
  once: true,
  lead: bars(
    ". . . . . . . . G4 C5 E5 G5 - . E5 .",
    "G5 - - - . . F5 . A5 - - - C6 - - .",
    "B5 . B5 . A5 . B5 . D6 - - - B5 - G5 .",
    "C6 - - - - - - - - - - - . . . .",
    "E5 - G5 - C6 - - G5 A5 - C6 - F6 - - -",
    "D6 - B5 - G5 - - B5 D6 - E6 - D6 - B5 -",
    "C6 - A5 - F5 - A5 C6 D6 - B5 - G5 - B5 D6",
    "E6 - - - C6 - G5 - C6 - - - - - . .",
  ),
  harmony: bars(
    ". . . . . . . . E4 G4 C5 E5 - . C5 .",
    "E5 - - - . . C5 . F5 - - - A5 - - .",
    "G5 . G5 . F5 . G5 . B5 - - - G5 - D5 .",
    "E5 - - - - - - - - - - - . . . .",
    "C5 - E5 - G5 - - E5 F5 - A5 - C6 - - -",
    "B5 - G5 - D5 - - G5 B5 - C6 - B5 - G5 -",
    "A5 - F5 - C5 - F5 A5 B5 - G5 - D5 - G5 B5",
    "C6 - - - G5 - E5 - G5 - - - - - . .",
  ),
  bass: bars(
    ". . . . . . . . C3 - - - C3 - G2 -",
    "C3 - - - . . F2 . F2 - - - F3 - - .",
    "G2 . G2 . G2 . G2 . G3 - - - G2 - - .",
    "C2 - - - - - - - - - - - . . . .",
    "C3 - C3 - G2 - C3 - F2 - F2 - C3 - F2 -",
    "G2 - G2 - D3 - G2 - G2 - G2 - D3 - G2 -",
    "F2 - F2 - C3 - F2 - G2 - G2 - G2 - G2 -",
    "C3 - - - G2 - - - C2 - - - - - . .",
  ),
  drums: bars(
    ". . . . . . . . k . k . s . k .",
    "k . . . . . k . k . s . k . . .",
    "s . s . s . s . k . . . s s s s",
    "k . . . . . . . . . . . . . . .",
    "k . h . s . h . k . h . s . h .",
    "k . h . s . h k k . h . s . h .",
    "k . s . k . s . k k s . s s s s",
    "k . . . k . . . k . . . . . . .",
  ),
};

// falling and fading
const defeat: Song = {
  style: "chip",
  tempo: 100,
  once: true,
  lead: bars(
    ". . . . . . . . E5 - - . D#5 - - .",
    "D5 - - . C5 - - . B4 - - - - - . .",
    "C5 - . B4 - . A4 - - - G#4 - - - . .",
    "A4 - - - - - - - - - - - . . . .",
  ),
  harmony: bars(
    ". . . . . . . . C5 - - . B4 - - .",
    "A#4 - - . A4 - - . G4 - - - - - . .",
    "A4 - . G4 - . F4 - - - E4 - - - . .",
    "C4 - - - - - - - - - - - . . . .",
  ),
  bass: bars(
    ". . . . . . . . A2 - - - - - - -",
    "F2 - - - - - - - E2 - - - - - - -",
    "F2 - - - - - D2 - E2 - - - - - . .",
    "A1 - - - - - - - - - - - . . . .",
  ),
  drums: bars(
    ". . . . . . . . k . . . . . . .",
    "k . . . . . . . k . . . . . . .",
    "k . . . . . . . k . . . . . . .",
    "k . . . . . . . . . . . . . . .",
  ),
};

export const SONGS: Record<"action" | "boss" | "synth" | "adventure" | "mystic" | "finale" | "victory" | "defeat", Song> = { action, boss, synth, adventure, mystic, finale, victory, defeat };

/** The tune of each stage. */
const STAGE_SONGS = ["action", "synth", "synth", "adventure", "adventure", "mystic", "mystic", "finale", "finale", "finale"] as const;

export type SongName = keyof typeof SONGS;

export function songFor(screen: Screen, bossAlive: boolean, stage = 1): SongName | null {
  if (screen === "splash" || screen === "pause") return null;
  if (screen === "won" || screen === "unlock") return "victory";
  if (screen === "over") return "defeat";
  const inRound = screen === "play" || screen === "pick" || screen === "cleared";
  if (!inRound) return "action";
  if (bossAlive) return "boss";
  return STAGE_SONGS[Math.min(Math.max(stage, 1), STAGE_SONGS.length) - 1]!;
}

const SEMITONES: Record<string, number> = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 };

export function frequency(note: string): number {
  const [, letter, sharp, octave] = /^([A-G])(#?)(\d)$/.exec(note) ?? [];
  if (!letter) return 0;
  return 440 * 2 ** ((SEMITONES[letter]! + (sharp ? 1 : 0)) / 12 + Number(octave) - 4);
}

/** Start times of the steps to schedule now. After a gap it starts over from now. */
export function dueSteps(next: number, now: number, lookahead: number, stepLength: number): { times: number[]; next: number } {
  const result: number[] = [];
  let time = next < now - stepLength ? now : next;
  while (time < now + lookahead) {
    result.push(time);
    time += stepLength;
  }
  return { times: result, next: time };
}
