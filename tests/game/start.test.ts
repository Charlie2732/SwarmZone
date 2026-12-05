import { describe, expect, it } from "vitest";
import { WEAPON_IDS } from "../../src/game/arms";
import { advance, createGame, start } from "../../src/game/screens";
import { offerUpgrades } from "../../src/game/upgrades";
import { damageMonster } from "../../src/game/weapons";
import { addMonster, DT, STILL, VIEW } from "../helpers";

describe("weapons", () => {
  it("are not chosen in a menu: every round starts at once with normal shots", () => {
    const game = createGame(0);
    for (const seed of [1, 2]) {
      start(game, seed);
      expect(game.screen).toBe("play");
      expect(game.round.weapons.map((w) => w.id)).toEqual(["shot"]);
      game.round.player.health = 0;
      advance(game, STILL, VIEW, DT);
      advance(game, STILL, VIEW, 1);
    }
  });
  it("can all turn up as level-up cards from the first round", () => {
    const game = createGame(0);
    start(game, 1);
    const seen = new Set<string>();
    for (let i = 0; i < 300; i++) for (const id of offerUpgrades(game.round)) seen.add(id);
    for (const id of WEAPON_IDS.filter((w) => w !== "shot")) expect(seen).toContain(`weapon:${id}`);
  });
  it("are not unlocked by bosses: the stage is simply cleared", () => {
    const game = createGame(0);
    start(game, 1);
    damageMonster(game.round, addMonster(game.round, "boss", 500, 0), 1e6, []);
    advance(game, STILL, VIEW, DT);
    expect(game.screen).toBe("cleared");
  });
});
