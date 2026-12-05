import { describe, expect, it } from "vitest";
import { wantsAllWeapons } from "../../src/storage/testmode";

describe("test shortcut for all weapons", () => {
  it("works only on the development server", () => {
    expect(wantsAllWeapons("?allavapen", true)).toBe(true);
    expect(wantsAllWeapons("?allavapen", false)).toBe(false);
    expect(wantsAllWeapons("", true)).toBe(false);
  });
});
