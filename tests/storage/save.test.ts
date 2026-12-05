import { describe, expect, it } from "vitest";
import { loadSave, parseSave, SAVE_KEY, writeSave } from "../../src/storage/save";

const defaults = { version: 1, bestTime: 0, soundOn: true };

function memory() {
  const data = new Map<string, string>();
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), data };
}
const broken = {
  getItem: (): string | null => { throw new Error("blocked"); },
  setItem: (): void => { throw new Error("full"); },
};

describe("saved data", () => {
  it.each([null, "", "nonsense", "42", "null", "[]", '{"version":2,"bestTime":9,"soundOn":false}'])(
    "falls back to defaults for %j",
    (text) => expect(parseSave(text)).toEqual(defaults),
  );
  it.each(["-1", '"10"', "1e999", "null"])("rejects the best time %s but keeps the sound setting", (bad) => {
    expect(parseSave(`{"version":1,"bestTime":${bad},"soundOn":false}`)).toEqual({ ...defaults, soundOn: false });
  });
  it("rejects a sound setting that is not true or false", () => {
    expect(parseSave('{"version":1,"bestTime":12,"soundOn":"no"}')).toEqual({ ...defaults, bestTime: 12 });
  });
  it("writes under one key and reads back", () => {
    const store = memory();
    writeSave(store, { version: 1, bestTime: 75.5, soundOn: false });
    expect([...store.data.keys()]).toEqual([SAVE_KEY]);
    expect(loadSave(store)).toEqual({ version: 1, bestTime: 75.5, soundOn: false });
  });
  it("plays on without usable storage", () => {
    expect(loadSave(broken)).toEqual(defaults);
    expect(loadSave(null)).toEqual(defaults);
    expect(() => writeSave(broken, { version: 1, bestTime: 1, soundOn: true })).not.toThrow();
    expect(() => writeSave(null, { version: 1, bestTime: 1, soundOn: true })).not.toThrow();
  });
});
