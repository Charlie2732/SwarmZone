import { describe, expect, it } from "vitest";
import type { GameEvent } from "../../src/game/events";
import { createMonster, updateSpawning } from "../../src/game/monsters";
import { advance, choose, createGame, start, type Game } from "../../src/game/screens";
import type { Round } from "../../src/game/state";
import { damageMonster } from "../../src/game/weapons";
import { WEAPON_IDS } from "../../src/game/arms";
import { addMonster, DT, quietRound, STILL, VIEW } from "../helpers";

function killBoss(r: Round, events: GameEvent[] = []) {
  damageMonster(r, addMonster(r, "boss", 500, 0), 1e9, events);
  return events;
}

describe("stages", () => {
  it("start at one", () => expect(quietRound()).toMatchObject({ stage: 1, won: false, nextBossAt: 90 }));
  it("send one boss and wait for it to fall", () => {
    const r = quietRound();
    for (const time of [90, 180, 400]) {
      r.time = time;
      updateSpawning(r, VIEW, DT, []);
    }
    expect(r.monsters.filter((m) => m.kind === "boss")).toHaveLength(1);
  });
  it("advance when the boss falls, with the next boss 90 s later", () => {
    const r = quietRound();
    r.time = 130;
    const events = killBoss(r);
    expect(r).toMatchObject({ stage: 2, nextBossAt: 220, won: false });
    expect(events).toContainEqual({ type: "stage", stage: 2 });
  });
  it("are won after the tenth boss", () => {
    const r = quietRound();
    r.stage = 10;
    const events = killBoss(r);
    expect(r).toMatchObject({ stage: 10, won: true });
    expect(events).toContainEqual({ type: "victory" });
  });
});

describe("bosses", () => {
  const boss = (stage: number) => createMonster("boss", 0, 0, 100, stage);
  it("are each harder than the one before", () => {
    for (let stage = 2; stage <= 10; stage++) {
      expect(boss(stage).health).toBeGreaterThan(boss(stage - 1).health);
      expect(boss(stage).contactDamage).toBeGreaterThan(boss(stage - 1).contactDamage);
      expect(boss(stage).speed).toBeGreaterThan(boss(stage - 1).speed);
    }
    expect(boss(5).health / boss(1).health).toBeCloseTo(4.2);
  });
  it("leave ordinary monsters as they were", () => {
    expect(createMonster("blob", 0, 0, 100, 10)).toEqual(createMonster("blob", 0, 0, 100, 1));
  });
  it("arrive with the strength of the current stage", () => {
    const r = quietRound();
    r.stage = 4;
    r.time = 90;
    updateSpawning(r, VIEW, DT, []);
    const arrived = r.monsters.find((m) => m.kind === "boss")!;
    expect(arrived.health).toBeCloseTo(createMonster("boss", 0, 0, 90, 4).health);
  });
});

describe("victory", () => {
  const wait = (g: Game, s: number) => advance(g, STILL, VIEW, s);
  function finalBoss(unlocked = [...WEAPON_IDS]) {
    const g = createGame(0, unlocked);
    start(g, 1);
    if (g.screen === "arm") {
      wait(g, 0.6);
      choose(g, 0, 1);
    }
    g.round.spawnTimer = 1e9;
    g.round.stage = 10;
    g.round.time = 900;
    killBoss(g.round);
    return g;
  }
  it("ends the round and keeps the best time", () => {
    const g = finalBoss();
    wait(g, DT);
    expect(g.screen).toBe("won");
    expect(g.bestTime).toBeGreaterThan(900);
  });
  it("comes after the weapon unlock", () => {
    const g = finalBoss(["shot"]);
    wait(g, DT);
    expect(g.screen).toBe("unlock");
    wait(g, 0.6);
    choose(g, 0);
    expect(g.screen).toBe("won");
  });
  it("is not given to a dead astronaut", () => {
    const g = finalBoss();
    g.round.player.health = 0;
    wait(g, DT);
    expect(g.screen).toBe("over");
  });
  it("leads to a new round at stage one", () => {
    const g = finalBoss();
    wait(g, DT);
    wait(g, 0.6);
    start(g, 2);
    expect(g.screen).toBe("arm");
    wait(g, 0.6);
    start(g, 3);
    expect(g.round).toMatchObject({ stage: 1, won: false });
  });
});
