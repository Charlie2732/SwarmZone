import { describe, expect, it } from "vitest";
import type { MonsterKind } from "../../src/game/state";
import { moveShots } from "../../src/game/weapons";
import { updateWeapons } from "../../src/game/arsenal";
import { addMonster, DT, quietRound } from "../helpers";

function pushedBy(kind: MonsterKind): number {
  const r = quietRound();
  const m = addMonster(r, kind, 50, 0);
  m.health = 100;
  r.weapons[0]!.timer = 0;
  updateWeapons(r, DT, []);
  for (let i = 0; i < 30; i++) moveShots(r, DT, []);
  return m.x - 50;
}

describe("hit feel in the rules", () => {
  it("pushes ordinary monsters back along the shot, heavy ones less", () => {
    expect(pushedBy("blob")).toBeGreaterThan(0);
    expect(pushedBy("bat")).toBeGreaterThan(pushedBy("tank"));
  });
  it("does not push bosses", () => expect(pushedBy("boss")).toBe(0));
  it("makes a hit monster flash", () => {
    const r = quietRound();
    const m = addMonster(r, "tank", 50, 0);
    r.weapons[0]!.timer = 0;
    updateWeapons(r, DT, []);
    for (let i = 0; i < 30 && m.health === 6; i++) moveShots(r, DT, []);
    expect(m.flash).toBeGreaterThan(0);
  });
});
