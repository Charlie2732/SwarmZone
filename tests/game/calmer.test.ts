import { describe, expect, it } from "vitest";
import { createMonster } from "../../src/game/monsters";
import { CROWD, MONSTERS } from "../../src/game/tuning";

describe("calmer swarm", () => {
  it("toughens more slowly: about 2.2 times the first health after three minutes", () => {
    expect(createMonster("blob", 0, 0, 180).health / MONSTERS.blob.health).toBeCloseTo(2.2);
  });
  it("brings about 15 % fewer monsters, still more with every stage", () => {
    expect(1.8 / CROWD.delayFirstStage).toBeCloseTo(0.86, 1);
    expect(0.8 / CROWD.delayLastStage).toBeCloseTo(0.86, 1);
    expect([CROWD.roomFirstStage, CROWD.roomFirstStage + CROWD.roomPerStage * 9, CROWD.mostRoom]).toEqual([38, 146, 146]);
    expect(CROWD.delayLastStage).toBeLessThan(CROWD.delayFirstStage);
  });
});
