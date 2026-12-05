import { describe, expect, it } from "vitest";
import type { GameEvent } from "../../src/game/events";
import { HERO_NAMES, hurtPlayer, type Hero } from "../../src/game/heroes";
import { createGame, start } from "../../src/game/screens";
import { createRound } from "../../src/game/state";
import { step } from "../../src/game/step";
import { SHIELD } from "../../src/game/tuning";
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
  it("are named", () => expect(HERO_NAMES).toEqual({ astro: "DUTCH", nova: "RIPLEY" }));
  it("differ in health, speed and reach, not in weapons", () => {
    const [dutch, ripley] = [roundFor("astro").player, roundFor("nova").player];
    expect([dutch.health, dutch.maxHealth, dutch.speed, dutch.pickupReach]).toEqual([130, 130, 90, 45]);
    expect([ripley.health, ripley.maxHealth, ripley.speed, ripley.pickupReach]).toEqual([95, 95, 115, 110]);
    expect([dutch.damage, dutch.shotDelay]).toEqual([ripley.damage, ripley.shotDelay]);
  });
  it("start a round as the chosen figure", () => {
    const game = createGame(0, ["shot"], "nova");
    start(game, 1);
    expect(game.round.player.maxHealth).toBe(95);
  });
});

describe("shield", () => {
  it("stops a hit, holds for a moment and then has to recharge", () => {
    const r = roundFor("astro");
    const events: GameEvent[] = [];
    expect(hurtPlayer(r, 20, events)).toBe(false);
    expect(events).toEqual([{ type: "shield" }]);
    expect(hurtPlayer(r, 20, events)).toBe(false);
    expect(r.player.health).toBe(130);
    for (let t = 0; t < SHIELD.active + 0.1; t += DT) step(r, STILL, VIEW, DT);
    expect(hurtPlayer(r, 20, events)).toBe(true);
    expect(r.player.health).toBe(110);
    for (let t = 0; t < SHIELD.recharge; t += DT) step(r, STILL, VIEW, DT);
    expect(hurtPlayer(r, 20, events)).toBe(false);
    expect(r.player.health).toBe(110);
  });
  it("is Dutch's alone", () => {
    const r = roundFor("nova");
    expect(hurtPlayer(r, 20, [])).toBe(true);
    expect(r.player.health).toBe(75);
  });
});

describe("looks and cards", () => {
  /** Pixels painted in the rows of the body. */
  const width = (g: Grid) => g.cells.slice(11 * g.w, 17 * g.w).filter(Boolean).length;
  it("draws Ripley slimmer", () => expect(width(ART.nova[0]!)).toBeLessThan(width(ART.astronaut[0]!) - 5));
  it.each([viewFor(360, 640, 1), viewFor(800, 360, 1)])("fits both cards, large enough for their facts (%o)", (view) => {
    const [a, b] = heroRects(view);
    expect(a!.w).toBeGreaterThanOrEqual(130);
    expect(a!.x).toBeGreaterThanOrEqual(0);
    expect(b!.x + b!.w).toBeLessThanOrEqual(view.width);
    expect(a!.x + a!.w).toBeLessThan(b!.x);
    expect(a!.y + a!.h).toBeLessThanOrEqual(view.height / 2 + 94);
  });
});
