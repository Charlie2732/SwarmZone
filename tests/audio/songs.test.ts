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
    expect(song.lead.length).toBe(128);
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
    for (const screen of ["title", "arm", "play", "pick", "unlock"] as const) expect(songFor(screen, false)).toBe("action");
  });
  it("changes while a boss is alive", () => {
    expect(songFor("play", true)).toBe("boss");
    expect(songFor("title", true)).toBe("action");
  });
  it("is silent when paused or over", () => {
    expect(songFor("pause", false)).toBeNull();
    expect(songFor("over", true)).toBeNull();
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
