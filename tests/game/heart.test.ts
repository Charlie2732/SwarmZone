import { describe, expect, it } from "vitest";
import type { GameEvent } from "../../src/game/events";
import { advance, createGame, start } from "../../src/game/screens";
import { step } from "../../src/game/step";
import { HEART } from "../../src/game/tuning";
import { damageMonster } from "../../src/game/weapons";
import { addMonster, DT, quietRound, STILL, VIEW } from "../helpers";

function until(time: number) {
  const r = quietRound();
  r.nextBossAt = Infinity;
  r.time = time;
  return r;
}
const frame = (r: ReturnType<typeof quietRound>): GameEvent[] => {
  r.spawnTimer = 1e9;
  r.weapons[0]!.timer = 1e9;
  return step(r, STILL, VIEW, DT);
};

describe("heart", () => {
  it("appears once, 40 seconds into the stage, near the player but not on top", () => {
    const r = until(HEART.after - 1);
    frame(r);
    expect(r.heart).toBeNull();
    r.time = HEART.after;
    expect(frame(r)).toContainEqual({ type: "heart" });
    expect(Math.hypot(r.heart!.x, r.heart!.y)).toBeCloseTo(HEART.distance);
    r.heart = null;
    r.time = 500;
    frame(r);
    expect(r.heart).toBeNull();
  });
  it("heals half of the full health when touched", () => {
    const r = until(10);
    r.player.health = 20;
    r.heart = { x: 5, y: 0 };
    expect(frame(r)).toContainEqual({ type: "healed" });
    expect(r.player.health).toBe(70);
    expect(r.heart).toBeNull();
  });
  it("never heals past full, and waits while the astronaut is unhurt", () => {
    const r = until(10);
    r.heart = { x: 5, y: 0 };
    frame(r);
    expect(r.heart).not.toBeNull();
    r.player.health = 90;
    frame(r);
    expect(r.player.health).toBe(100);
  });
  it("comes again in the next stage", () => {
    const game = createGame(0, ["shot", "rocket", "laser", "lightning", "saw", "mine"]);
    game.screen = "play";
    game.round = until(100);
    game.round.crystalsNeeded = 1000;
    game.round.heart = { x: 900, y: 0 };
    game.round.heartAt = Infinity;
    damageMonster(game.round, addMonster(game.round, "boss", 500, 0), 1e9, []);
    advance(game, STILL, VIEW, DT);
    expect(game.round.heart).toBeNull();
    expect(game.round.heartAt).toBeCloseTo(100 + DT + HEART.after);
  });
  it("is set for the first stage of a new round", () => {
    const game = createGame(0);
    start(game, 1);
    expect(game.round).toMatchObject({ heart: null, heartAt: HEART.after });
  });
});
