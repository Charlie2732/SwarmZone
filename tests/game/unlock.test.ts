import { describe, expect, it } from "vitest";
import { WEAPON_IDS, type WeaponId } from "../../src/game/arms";
import { advance, choose, createGame, start, type Game } from "../../src/game/screens";
import { damageMonster } from "../../src/game/weapons";
import { addMonster, DT, STILL, VIEW } from "../helpers";

const wait = (g: Game, seconds: number) => advance(g, STILL, VIEW, seconds);

function playing(unlocked: WeaponId[] = ["shot"]): Game {
  const g = createGame(0, unlocked);
  start(g, 5);
  if (g.screen === "arm") {
    wait(g, 0.6);
    choose(g, 0, 5);
  }
  g.round.spawnTimer = 1e9;
  return g;
}

function killBoss(g: Game) {
  damageMonster(g.round, addMonster(g.round, "boss", 500, 0), 1e6, []);
  return wait(g, DT);
}

describe("starting weapon", () => {
  it("starts at once with only normal shots at first", () => {
    const g = createGame(0);
    start(g, 5);
    expect(g.screen).toBe("play");
    expect(g.round.weapons.map((w) => w.id)).toEqual(["shot"]);
  });
  it("is chosen when more are unlocked", () => {
    const g = createGame(0, ["shot", "laser"]);
    start(g, 5);
    expect(g.screen).toBe("arm");
    wait(g, 0.6);
    choose(g, WEAPON_IDS.indexOf("laser"), 7);
    expect(g.screen).toBe("play");
    expect(g.round.weapons.map((w) => w.id)).toEqual(["laser"]);
  });
  it("cannot be a locked one", () => {
    const g = createGame(0, ["shot", "laser"]);
    start(g, 5);
    wait(g, 0.6);
    choose(g, WEAPON_IDS.indexOf("mine"), 7);
    expect(g.screen).toBe("arm");
  });
  it("is the last used one when confirmed without choosing", () => {
    const g = createGame(0, ["shot", "laser"]);
    start(g, 5);
    wait(g, 0.6);
    choose(g, WEAPON_IDS.indexOf("laser"), 7);
    g.round.player.health = 0;
    wait(g, DT);
    wait(g, 0.6);
    start(g, 8);
    wait(g, 0.6);
    start(g, 9);
    expect(g.round.weapons[0]!.id).toBe("laser");
  });
});

describe("unlocking", () => {
  it("is offered when a boss is defeated", () => {
    const g = playing();
    killBoss(g);
    expect(g.screen).toBe("unlock");
    expect(g.round.offered).toEqual([]);
  });
  it("adds the chosen weapon to the collection and the round", () => {
    const g = playing();
    killBoss(g);
    expect(choose(g, 0)).toEqual([]);
    wait(g, 0.6);
    const events = choose(g, 0);
    expect(events).toContainEqual({ type: "unlock", id: "rocket" });
    expect(g.unlocked).toEqual(["shot", "rocket"]);
    expect(g.round.weapons.map((w) => w.id)).toEqual(["shot", "rocket"]);
    // a boss also ends the stage
    expect(g.screen).toBe("cleared");
  });
  it("does not give a fifth weapon in the round", () => {
    const g = playing(["shot", "rocket", "laser", "lightning"]);
    for (const id of ["rocket", "laser", "lightning"] as const) g.round.weapons.push({ id, step: 1, timer: 1e9 });
    killBoss(g);
    wait(g, 0.6);
    choose(g, 0);
    expect(g.unlocked).toContain("saw");
    expect(g.round.weapons).toHaveLength(4);
  });
  it("shows nothing when all are unlocked", () => {
    const g = playing([...WEAPON_IDS]);
    killBoss(g);
    expect(g.screen).not.toBe("unlock");
  });
  it("gives one choice per boss", () => {
    const g = playing();
    damageMonster(g.round, addMonster(g.round, "boss", 500, 0), 1e6, []);
    killBoss(g);
    wait(g, 0.6);
    choose(g, 0);
    expect(g.screen).toBe("unlock");
    wait(g, 0.6);
    choose(g, 0);
    expect(g.unlocked).toHaveLength(3);
  });
  it("is lost when the astronaut dies in the same instant", () => {
    const g = playing();
    damageMonster(g.round, addMonster(g.round, "boss", 500, 0), 1e6, []);
    g.round.player.health = 0;
    wait(g, DT);
    expect(g.screen).toBe("over");
  });
});
