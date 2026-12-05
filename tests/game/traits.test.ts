import { describe, expect, it } from "vitest";
import type { GameEvent } from "../../src/game/events";
import { HERO_NAMES, hurtPlayer, type Hero } from "../../src/game/heroes";
import { createGame, start } from "../../src/game/screens";
import { createRound } from "../../src/game/state";
import { step } from "../../src/game/step";
import { SHIELD } from "../../src/game/tuning";
import { applyUpgrade, offerUpgrades } from "../../src/game/upgrades";
import { ART } from "../../src/render/art";
import { heroRects, viewFor } from "../../src/render/layout";
import type { Grid } from "../../src/render/pixelart";
import { DT, STILL, VIEW } from "../helpers";

const roundFor = (hero: Hero) => {
  const r = createRound(1, "shot", ["shot"], hero);
  r.spawnTimer = 1e9;
  r.nextBossAt = Infinity;
  r.heartAt = Infinity;
  return r;
};

describe("Dutch and Ripley", () => {
  it("are named", () => expect(HERO_NAMES).toEqual({ astro: "DUTCH", nova: "RIPLEY", vex: "VEX" }));
  it("differ in health and speed only", () => {
    const [dutch, ripley] = [roundFor("astro").player, roundFor("nova").player];
    expect([dutch.health, dutch.maxHealth, dutch.speed]).toEqual([120, 120, 120]);
    expect([ripley.health, ripley.maxHealth, ripley.speed]).toEqual([100, 100, 140]);
    expect({ ...ripley, health: 0, maxHealth: 0, speed: 0 }).toEqual({ ...dutch, health: 0, maxHealth: 0, speed: 0 });
  });
  it("start a round as the chosen figure", () => {
    const game = createGame(0, "nova");
    start(game, 1);
    expect(game.round.player.maxHealth).toBe(100);
  });
});

describe("shield card", () => {
  it("is had by neither at the start, and offered to both", () => {
    for (const hero of ["astro", "nova"] as const) {
      const r = roundFor(hero);
      expect(hurtPlayer(r, 20, [])).toBe(true);
      const seen = new Set<string>();
      for (let i = 0; i < 300; i++) for (const id of offerUpgrades(r)) seen.add(id);
      expect(seen).toContain("shield");
    }
  });
  it("stops a hit, holds for a moment and then has to recharge", () => {
    const r = roundFor("nova");
    applyUpgrade(r, "shield");
    const events: GameEvent[] = [];
    expect(hurtPlayer(r, 20, events)).toBe(false);
    expect(events).toEqual([{ type: "shield" }]);
    expect(hurtPlayer(r, 20, events)).toBe(false);
    expect(r.player.health).toBe(100);
    for (let t = 0; t < SHIELD.active + 0.1; t += DT) step(r, STILL, VIEW, DT);
    expect(hurtPlayer(r, 20, events)).toBe(true);
    expect(r.player.health).toBe(80);
    for (let t = 0; t < SHIELD.recharge; t += DT) step(r, STILL, VIEW, DT);
    expect(hurtPlayer(r, 20, events)).toBe(false);
    expect(r.player.health).toBe(80);
  });
  it("recharges faster with each step", () => {
    const wait = (steps: number) => {
      const r = roundFor("astro");
      for (let i = 0; i < steps; i++) applyUpgrade(r, "shield");
      hurtPlayer(r, 1, []);
      return r.shieldWait;
    };
    expect([1, 2, 3].map(wait)).toEqual([15, 12, 9]);
  });
});

describe("looks and cards", () => {
  /** Pixels painted in the rows of the body. */
  const width = (g: Grid) => g.cells.slice(11 * g.w, 17 * g.w).filter(Boolean).length;
  it("draws Ripley slimmer", () => expect(width(ART.nova[0]!)).toBeLessThan(width(ART.astronaut[0]!) - 5));
  it.each([viewFor(360, 640, 1), viewFor(800, 360, 1)])("fits both cards (%o)", (view) => {
    const [a, b] = heroRects(view);
    expect(a!.x).toBeGreaterThanOrEqual(0);
    expect(b!.x + b!.w).toBeLessThanOrEqual(view.width);
    expect(a!.x + a!.w).toBeLessThan(b!.x);
    expect(a!.y + a!.h).toBeLessThanOrEqual(view.height / 2 + 76);
  });
});
