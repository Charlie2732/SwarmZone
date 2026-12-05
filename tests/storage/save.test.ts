import { describe, expect, it } from "vitest";
import { loadSave, parseSave, SAVE_KEY, writeSave } from "../../src/storage/save";

const defaults = { version: 2, bestTime: 0, soundOn: true, musicOn: true, hero: "astro", xp: { astro: 0, nova: 0, vex: 0 }, progress: { awards: [], kills: 0, bombKills: 0, cleared3: [], vex: false }, checkpoint: null };

function memory() {
  const data = new Map<string, string>();
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), data };
}
const broken = {
  getItem: (): string | null => { throw new Error("blocked"); },
  setItem: (): void => { throw new Error("full"); },
};

describe("saved data", () => {
  it.each([null, "", "nonsense", "42", "null", "[]", '{"version":3,"bestTime":9,"soundOn":false}'])(
    "falls back to defaults for %j",
    (text) => expect(parseSave(text)).toEqual(defaults),
  );
  it.each(["-1", '"10"', "1e999", "null"])("rejects the best time %s but keeps the sound setting", (bad) => {
    expect(parseSave(`{"version":2,"bestTime":${bad},"soundOn":false}`)).toEqual({ ...defaults, soundOn: false });
  });
  it("rejects a sound setting that is not true or false", () => {
    expect(parseSave('{"version":1,"bestTime":12,"soundOn":"no"}')).toEqual({ ...defaults, bestTime: 12 });
  });
  it("rejects a music setting that is not true or false", () => {
    expect(parseSave('{"version":2,"musicOn":0}').musicOn).toBe(true);
    expect(parseSave('{"version":2,"musicOn":false}').musicOn).toBe(false);
  });
  it("keeps the values of a version 1 record", () => {
    expect(parseSave('{"version":1,"bestTime":44,"soundOn":false}')).toEqual({ ...defaults, bestTime: 44, soundOn: false });
  });
  it("ignores the list of unlocked weapons that older saves carry", () => {
    expect(parseSave('{"version":2,"unlocked":["shot","saw"],"bestTime":9}')).toEqual({ ...defaults, bestTime: 9 });
  });
  it("writes under one key and reads back", () => {
    const store = memory();
    writeSave(store, { version: 2, bestTime: 75.5, soundOn: false, musicOn: false, hero: "nova", xp: { astro: 3, nova: 90, vex: 0 }, progress: defaults.progress as never, checkpoint: null });
    expect([...store.data.keys()]).toEqual([SAVE_KEY]);
    expect(loadSave(store)).toEqual({ version: 2, bestTime: 75.5, soundOn: false, musicOn: false, hero: "nova", xp: { astro: 3, nova: 90, vex: 0 }, progress: defaults.progress, checkpoint: null });
  });
  it("plays on without usable storage", () => {
    expect(loadSave(broken)).toEqual(defaults);
    expect(loadSave(null)).toEqual(defaults);
    expect(() => writeSave(broken, parseSave(null))).not.toThrow();
    expect(() => writeSave(null, parseSave(null))).not.toThrow();
  });
});
