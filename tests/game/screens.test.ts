import { describe, expect, it } from "vitest";
import { advance, choose, createGame, pause, resume, start, type Game } from "../../src/game/screens";
import { UPGRADES } from "../../src/game/upgrades";
import { addMonster, DT, STILL, VIEW } from "../helpers";

function playing(): Game {
  const g = createGame(0);
  start(g, 5);
  g.round.spawnTimer = 1e9;
  return g;
}
const wait = (g: Game, seconds: number) => advance(g, STILL, VIEW, seconds);

describe("screens", () => {
  it("shows the title first and starts a new round", () => {
    const g = createGame(0);
    expect(g.screen).toBe("title");
    start(g, 5);
    expect(g.screen).toBe("play");
    expect(g.round).toMatchObject({ time: 0, level: 1 });
  });
  it("does not advance the round outside play", () => {
    const g = createGame(0);
    wait(g, 1);
    expect(g.round.time).toBe(0);
  });
  it("pauses and resumes", () => {
    const g = playing();
    pause(g);
    wait(g, 1);
    expect([g.screen, g.round.time]).toEqual(["pause", 0]);
    resume(g);
    expect(g.screen).toBe("play");
  });
  it("ends the round at zero health and keeps the best time", () => {
    const g = playing();
    g.round.time = 50;
    g.round.player.health = 0.01;
    addMonster(g.round, "blob", 0, 0);
    const events = wait(g, DT);
    expect(g.screen).toBe("over");
    expect(g.round.player.health).toBe(0);
    expect(g.bestTime).toBeCloseTo(50 + DT);
    expect(events).toContainEqual({ type: "gameOver" });
  });
  it("keeps an older, better time", () => {
    const g = playing();
    g.bestTime = 100;
    g.round.player.health = 0;
    wait(g, DT);
    expect(g.bestTime).toBe(100);
  });
  it("ignores a restart during the first half second", () => {
    const g = playing();
    g.round.player.health = 0;
    wait(g, DT);
    start(g, 6);
    expect(g.screen).toBe("over");
    wait(g, 0.6);
    start(g, 6);
    expect(g.screen).toBe("play");
    expect(g.round.player.health).toBe(g.round.player.maxHealth);
  });
  it("lets death win over a level gained at the same moment", () => {
    const g = playing();
    g.round.player.health = 0;
    g.round.crystalProgress = 99;
    wait(g, DT);
    expect(g.screen).toBe("over");
  });
});

describe("level up", () => {
  it("freezes and offers upgrades", () => {
    const g = playing();
    g.round.crystalProgress = 5;
    const events = wait(g, DT);
    expect(g.screen).toBe("pick");
    expect(g.round.offered).toHaveLength(3);
    expect(events).toContainEqual({ type: "level", level: 2 });
  });
  it("ignores a choice during the first half second, then applies it", () => {
    const g = playing();
    g.round.crystalProgress = 5;
    wait(g, DT);
    g.round.offered = ["rate", "magnet", "speed"];
    const id = "magnet";
    expect(choose(g, 1)).toEqual([]);
    wait(g, 0.6);
    expect(choose(g, 1)).toContainEqual({ type: "upgrade", id });
    expect(g.screen).toBe("play");
    expect(g.round.upgradeSteps[id]).toBe(1);
  });
  it("gives one choice per level, one at a time", () => {
    const g = playing();
    g.round.crystalProgress = 5 + 9;
    wait(g, DT);
    wait(g, 0.6);
    choose(g, 0);
    expect([g.screen, g.round.level]).toEqual(["pick", 3]);
    wait(g, 0.6);
    choose(g, 0);
    expect(g.screen).toBe("play");
  });
  it("restores health instead when nothing is left to choose", () => {
    const g = playing();
    for (const u of UPGRADES) g.round.upgradeSteps[u.id] = u.maxStep;
    g.round.weapons[0]!.step = 5;
    // no further weapons to be had either
    g.round.available = ["shot"];
    g.round.player.health = 3;
    g.round.crystalProgress = 5;
    wait(g, DT);
    expect([g.screen, g.round.player.health]).toEqual(["play", g.round.player.maxHealth]);
  });
});
