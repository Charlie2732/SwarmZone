import { describe, expect, it } from "vitest";
import { movePlayer } from "../../src/game/player";
import { createRound } from "../../src/game/state";

describe("movement", () => {
  it("moves at the player's speed", () => {
    const p = createRound(1).player;
    movePlayer(p, { x: 1, y: 0 }, 1);
    expect(p.x).toBeCloseTo(95);
    expect(p.y).toBe(0);
  });
  it("is no faster diagonally", () => {
    const p = createRound(1).player;
    movePlayer(p, { x: 1, y: 1 }, 1);
    expect(Math.hypot(p.x, p.y)).toBeCloseTo(95);
  });
  it("keeps a partial push slow", () => {
    const p = createRound(1).player;
    movePlayer(p, { x: 0.5, y: 0 }, 1);
    expect(p.x).toBeCloseTo(47.5);
  });
  it("faces the way it moves and keeps facing when moving straight up", () => {
    const p = createRound(1).player;
    movePlayer(p, { x: -1, y: 0 }, 0.1);
    expect(p.facing).toBe(-1);
    movePlayer(p, { x: 0, y: -1 }, 0.1);
    expect(p.facing).toBe(-1);
  });
});
