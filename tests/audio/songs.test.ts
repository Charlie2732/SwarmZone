import { describe, expect, it } from "vitest";
import { dueSteps, frequency, SONGS, songFor } from "../../src/audio/songs";

describe("songs", () => {
  it("turns note names into pitches", () => {
    expect(frequency("A4")).toBeCloseTo(440);
    expect(frequency("A5")).toBeCloseTo(880);
    expect(frequency("C4")).toBeCloseTo(261.63, 1);
    expect(frequency("A#4")).toBeCloseTo(466.16, 1);
  });
  it.each(Object.entries(SONGS))("%s has four voices of equal length with valid notes", (_, song) => {
    expect(song.lead.length).toBe(song === SONGS.defeat ? 64 : 128);
    for (const voice of [song.lead, song.harmony, song.bass]) {
      expect(voice).toHaveLength(song.lead.length);
      for (const token of voice) if (token !== "." && token !== "-") expect(frequency(token)).toBeGreaterThan(20);
    }
    expect(song.drums).toHaveLength(song.lead.length);
    for (const token of song.drums) expect(["k", "s", "h", "."]).toContain(token);
  });
});

describe("which song", () => {
  it("plays the action song on the menus and during play", () => {
    for (const screen of ["title", "play", "pick"] as const) expect(songFor(screen, false)).toBe("action");
  });
  it("changes tune as the stages pass", () => {
    const heard = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((stage) => songFor("play", false, stage));
    expect(heard).toEqual(["action", "synth", "synth", "adventure", "adventure", "mystic", "mystic", "finale", "finale", "finale"]);
    expect(songFor("play", true, 5)).toBe("boss");
    expect(songFor("title", false, 5)).toBe("action");
  });
  it("has tunes that all differ", () => {
    expect(new Set(Object.values(SONGS).map((song) => song.lead.join())).size).toBe(Object.keys(SONGS).length);
  });
  it("builds the synthwave tune on the first theme", () => {
    expect(SONGS.synth.style).toBe("synth");
    expect(SONGS.synth.lead.slice(0, 64)).toEqual(SONGS.action.lead.slice(0, 64));
    expect(SONGS.synth.lead.slice(64)).not.toEqual(SONGS.action.lead.slice(64));
    expect(SONGS.synth.tempo).toBeLessThan(SONGS.action.tempo);
  });
  it("changes while a boss is alive", () => {
    expect(songFor("play", true)).toBe("boss");
    expect(songFor("title", true)).toBe("action");
  });
  it("is silent when paused", () => {
    expect(songFor("pause", false)).toBeNull();
  });
  it("plays a melody once for victory and for defeat", () => {
    expect(songFor("won", false, 10)).toBe("victory");
    expect(songFor("over", true, 3)).toBe("defeat");
    expect([SONGS.victory.once, SONGS.defeat.once]).toEqual([true, true]);
    expect(Object.values(SONGS).filter((song) => song.once)).toHaveLength(2);
  });
});

describe("timing", () => {
  it("schedules the steps that fall within the lookahead", () => {
    const { times, next } = dueSteps(10, 10, 0.25, 0.1);
    expect(times.map((t) => t.toFixed(1))).toEqual(["10.0", "10.1", "10.2"]);
    expect(next).toBeCloseTo(10.3);
  });
  it("does not rush through missed steps after a gap", () => {
    const { times } = dueSteps(1, 60, 0.15, 0.1);
    expect(times).toHaveLength(2);
    expect(times[0]).toBeCloseTo(60);
  });
});
