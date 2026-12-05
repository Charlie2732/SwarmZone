import { describe, expect, it } from "vitest";
import type { GameEvent } from "../../src/game/events";
import { advance, createGame, pickPower, start } from "../../src/game/screens";
import { step } from "../../src/game/step";
import { BOSS, STAGE_BOMB } from "../../src/game/tuning";
import { testNew } from "../../src/storage/testmode";
import { addMonster, DT, quietRound, STILL, VIEW } from "../helpers";

function calm() {
  const r = quietRound();
  r.nextBossAt = Infinity;
  r.heartAt = Infinity;
  return r;
}
const wait = (r: ReturnType<typeof calm>, seconds: number) => {
  const events: GameEvent[] = [];
  for (let i = 0; i < Math.round(seconds / DT); i++) events.push(...step(r, STILL, VIEW, DT));
  return events;
};

describe("the bomb of a stage", () => {
  it("comes shortly before the boss", () => {
    expect(BOSS.after - STAGE_BOMB.after).toBe(15);
  });
  it("turns up once and stays until taken", () => {
    const r = calm();
    wait(r, STAGE_BOMB.after - 0.5);
    expect(r.bomb).toBeNull();
    expect(wait(r, 1)).toContainEqual({ type: "bombPlaced" });
    expect(Math.hypot(r.bomb!.x, r.bomb!.y)).toBeCloseTo(STAGE_BOMB.distance);
    expect(wait(r, 120).some((e) => e.type === "bombPlaced")).toBe(false);
    expect(r.bomb).not.toBeNull();
  });
  it("blows up everything near when run into, and takes a tenth of a boss", () => {
    const r = calm();
    r.bombAt = Infinity;
    r.player.health = r.player.maxHealth = 1e6;
    const near = addMonster(r, "tank", 150, 0);
    const far = addMonster(r, "tank", STAGE_BOMB.radius + 100, 0);
    const boss = addMonster(r, "boss", -150, 0);
    near.speed = far.speed = boss.speed = 0;
    r.bomb = { x: 5, y: 0 };
    const events = wait(r, DT);
    expect(events).toContainEqual({ type: "detonated" });
    expect(r.bomb).toBeNull();
    expect(r.monsters).not.toContain(near);
    expect(far.health).toBe(far.maxHealth);
    expect(boss.health).toBeCloseTo(boss.maxHealth * (1 - STAGE_BOMB.bossShare));
    expect(r.kills).toBe(1);
    expect(wait(r, 60).some((e) => e.type === "bombPlaced")).toBe(false);
  });
  it("is cleared away with the stage, and the next one comes anew", () => {
    const g = createGame(0);
    start(g, 1);
    g.round.time = 90;
    g.round.bomb = { x: 500, y: 0 };
    g.round.bombAt = Infinity;
    g.round.stageCleared = true;
    advance(g, STILL, VIEW, DT);
    pickPower(g, 0);
    expect(g.round.bomb).toBeNull();
    expect(g.round.bombAt).toBeCloseTo(g.round.time + STAGE_BOMB.after, 0);
  });
  it("has a test address", () => {
    expect(testNew("?nytt", true)).toBe(true);
    expect(testNew("?nytt", false)).toBe(false);
    expect(testNew("", true)).toBe(false);
  });
});
