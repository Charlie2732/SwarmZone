import { describe, expect, it } from "vitest";
import { commandForKey, dragStick, movementFrom, startStick } from "../../src/input/movement";

const none = new Set<string>();

describe("keyboard", () => {
  it.each([["arrowleft", -1, 0], ["a", -1, 0], ["d", 1, 0], ["arrowup", 0, -1], ["s", 0, 1]] as const)("%s", (key, x, y) => {
    expect(movementFrom(new Set([key]), null)).toEqual({ x, y });
  });
  it("normalises diagonals", () => {
    const m = movementFrom(new Set(["w", "d"]), null);
    expect(Math.hypot(m.x, m.y)).toBeCloseTo(1);
  });
});

describe("thumb", () => {
  it("ignores a drag under 6 units", () => {
    expect(movementFrom(none, dragStick(startStick(1, 100, 100), 105, 100))).toEqual({ x: 0, y: 0 });
  });
  it("is slower for a short drag and full for a long one", () => {
    expect(movementFrom(none, dragStick(startStick(1, 0, 0), 12, 0)).x).toBeCloseTo(0.5);
    expect(movementFrom(none, dragStick(startStick(1, 0, 0), 30, 0)).x).toBeCloseTo(1);
  });
  it("follows the thumb beyond 40 units", () => {
    expect(dragStick(startStick(1, 0, 0), 100, 0).originX).toBeCloseTo(60);
  });
});

describe("keys to commands", () => {
  it.each([
    ["title", "enter", "start"], ["title", " ", "start"], ["title", "m", "mute"], ["title", "n", "music"], ["play", "n", "music"], ["pause", "n", "music"], ["over", "n", null],
    ["play", "p", "pause"], ["play", "escape", "pause"], ["play", "m", "mute"], ["play", "enter", null],
    ["pause", "p", "resume"], ["pause", "escape", "resume"], ["pause", " ", "resume"], ["pause", "m", "mute"],
    ["over", "enter", "start"], ["over", "p", null], ["pick", "enter", null],
    ["won", "enter", "start"], ["won", "m", null], ["arm", "enter", "start"], ["arm", " ", "start"], ["unlock", "enter", null],
  ] as const)("%s + %j", (screen, key, command) => {
    expect(commandForKey(screen, key)).toEqual(command);
  });
  it("chooses weapons with number keys", () => {
    expect(commandForKey("arm", "6")).toEqual({ choose: 5 });
    expect(commandForKey("unlock", "5")).toEqual({ choose: 4 });
    expect(commandForKey("arm", "7")).toBeNull();
  });
  it("chooses upgrades with 1 to 3", () => {
    expect(commandForKey("pick", "2")).toEqual({ choose: 1 });
    expect(commandForKey("pick", "4")).toBeNull();
  });
});
