import type { Screen } from "../game/screens";

/**
 * Original tunes for this game. Every token is a sixteenth note: a note name starts a note,
 * "-" holds it and "." is silence. Drums: k kick, s snare, h hi-hat.
 */
export interface Song {
  tempo: number;
  lead: string[];
  harmony: string[];
  bass: string[];
  drums: string[];
}

const bars = (...lines: string[]) => lines.flatMap((line) => line.trim().split(/\s+/));
const times = (line: string, count: number) => Array<string>(count).fill(line).join(" ");

// bright and driving
const arpeggio = (low: string, mid: string, high: string) => times(`${low} ${mid} ${high} ${mid}`, 4);
const gallop = (root: string) => times(`${root}2 . ${root}2 ${root}3 . ${root}2 ${root}3 .`, 2);

const action: Song = {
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

export const SONGS = { action, boss };

export type SongName = keyof typeof SONGS;

export function songFor(screen: Screen, bossAlive: boolean): SongName | null {
  if (screen === "pause" || screen === "over") return null;
  const inRound = screen === "play" || screen === "pick" || screen === "unlock";
  return inRound && bossAlive ? "boss" : "action";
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
