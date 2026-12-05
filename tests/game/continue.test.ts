import { describe, expect, it } from "vitest";
import { advance, choose, createGame, pickPower, resume, snapshot, start, startNew } from "../../src/game/screens";
import { levelOf } from "../../src/game/mastery";
import { BOSS } from "../../src/game/tuning";
import { applyChoice } from "../../src/game/upgrades";
import { commandForKey } from "../../src/input/movement";
import { commandForTap, contains, continueButtons, heroRects, viewFor } from "../../src/render/layout";
import { parseSave, writeSave, loadSave, type SaveData } from "../../src/storage/save";
import { DT, STILL, VIEW } from "../helpers";

type Game = ReturnType<typeof createGame>;
const wait = (g: Game, s: number) => advance(g, STILL, VIEW, s);

/** Plays up to the moment stage five has been cleared. */
function clearedFive(): Game {
  const g = createGame(0, "nova");
  start(g, 1);
  const r = g.round;
  applyChoice(r, "weapon:drone");
  applyChoice(r, "weapon:drone");
  applyChoice(r, "heart");
  r.powers = ["ice"];
  r.power = "ice";
  r.stage = 6;
  r.time = 480;
  r.level = 17;
  r.kills = 300;
  r.bossKills = 5;
  r.bombKills = 7;
  r.player.health = 61;
  r.nextBossAt = r.time + BOSS.after;
  r.stageCleared = true;
  wait(g, DT);
  return g;
}
const reopened = (g: Game) => createGame(0, g.hero, g.xp, g.progress, g.checkpoint);

describe("a cleared stage", () => {
  it("keeps the round", () => {
    const g = clearedFive();
    expect(g.checkpoint).toMatchObject({ hero: "nova", stage: 6, level: 17, kills: 300 });
  });
  it("gives the experience at once, and only the rest at the end", () => {
    const g = clearedFive();
    expect(g.xp.nova).toBe(550);
    expect(g.progress.kills).toBe(300);
    wait(g, 0.6);
    start(g, 1);
    g.round.kills = 340;
    g.round.player.health = 0;
    wait(g, DT);
    expect([g.xp.nova, g.gained, g.levelBefore]).toEqual([590, 590, 1]);
    expect(levelOf(590)).toBeGreaterThan(1);
    expect(g.progress.kills).toBe(340);
    expect(g.progress.bombKills).toBe(7);
  });
  it("keeps the power chosen on the way on", () => {
    const g = clearedFive();
    g.round.powers = ["ice", "slam"];
    wait(g, 0.6);
    pickPower(g, 1);
    start(g, 1);
    expect(g.checkpoint!.power).toBe("slam");
  });
});

describe("continuing", () => {
  it("brings back the round at the start of the saved stage", () => {
    const g = reopened(clearedFive());
    start(g, 9);
    const r = g.round;
    expect([g.screen, g.hero, r.hero, r.stage, r.level]).toEqual(["pause", "nova", "nova", 6, 17]);
    expect(r.time).toBeCloseTo(480, 1);
    expect(r.weapons.map((w) => [w.id, w.step])).toEqual([["shot", 1], ["drone", 2]]);
    expect([r.player.health, r.player.maxHealth]).toEqual([61, 125]);
    expect([r.upgradeSteps.heart, r.power, r.kills, r.bossKills]).toEqual([1, "ice", 300, 5]);
    expect(r.nextBossAt).toBeCloseTo(r.time + BOSS.after, 1);
    expect(r.monsters).toEqual([]);
  });
  it("does not give the same experience twice", () => {
    const g = reopened(clearedFive());
    start(g, 9);
    resume(g);
    g.round.player.health = 0;
    wait(g, DT);
    expect([g.xp.nova, g.progress.kills]).toEqual([550, 300]);
    expect(g.checkpoint).toBeNull();
  });
  it("can be passed by for a new round, which forgets it", () => {
    const g = reopened(clearedFive());
    startNew(g, 9);
    // the figure reached level five, and with it a card for free
    expect([g.screen, g.round.stage, g.checkpoint]).toEqual(["pick", 1, null]);
  });
  it("is gone after a victory", () => {
    const g = reopened(clearedFive());
    start(g, 9);
    resume(g);
    g.round.won = true;
    wait(g, DT);
    expect(g.checkpoint).toBeNull();
  });
  it("is not offered for a locked figure", () => {
    const g = clearedFive();
    expect(createGame(0, "astro", g.xp, g.progress, { ...g.checkpoint!, hero: "vex" }).checkpoint).toBeNull();
  });
});

/** A fight in the middle of stage two, written down and read again as after closing the page. */
function interrupted(): { before: Game; after: Game } {
  const before = createGame(0);
  start(before, 5);
  const r = before.round;
  r.stage = 2;
  r.nextBossAt = 100;
  for (let i = 0; i < 400; i++) {
    r.player.health = r.player.maxHealth;
    advance(before, { x: 1, y: 0 }, VIEW, DT);
  }
  r.kills = 12;
  r.player.health = 23;
  r.heartAt = Infinity;
  r.heart = null;
  snapshot(before);
  const text = JSON.stringify({ version: 2, checkpoint: before.checkpoint });
  const after = createGame(0, "astro", before.xp, before.progress, parseSave(text).checkpoint);
  return { before, after };
}

describe("closing in the middle of a fight", () => {
  it("gains nothing: health, monsters, the boss and the heart are as they were", () => {
    const { before, after } = interrupted();
    start(after, 9);
    const [a, b] = [after.round, before.round];
    expect(a.player).toEqual(b.player);
    expect(b.monsters.length).toBeGreaterThan(0);
    expect(a.monsters).toEqual(b.monsters);
    expect(a.crystals).toEqual(b.crystals);
    expect([a.time, a.nextBossAt, a.heartAt, a.bombAt, a.rng.state]).toEqual([b.time, b.nextBossAt, b.heartAt, b.bombAt, b.rng.state]);
    expect(after.screen).toBe("pause");
  });
  it("keeps the cards that were offered, so that they cannot be drawn again", () => {
    const g = createGame(0);
    start(g, 3);
    g.round.crystalProgress = g.round.crystalsNeeded;
    wait(g, DT);
    expect(g.screen).toBe("pick");
    snapshot(g);
    const again = createGame(0, "astro", g.xp, g.progress, parseSave(JSON.stringify({ version: 2, checkpoint: g.checkpoint })).checkpoint);
    start(again, 99);
    expect([again.screen, again.round.offered]).toEqual(["pick", g.round.offered]);
    wait(again, 0.6);
    choose(again, 0);
    expect(again.screen).toBe("play");
  });
  it("leaves nothing to go back to after a death", () => {
    const { after } = interrupted();
    start(after, 9);
    resume(after);
    after.round.player.health = 0;
    wait(after, DT);
    snapshot(after);
    expect(after.checkpoint).toBeNull();
  });
  it("gives the figure what it had earned if a new round is started instead", () => {
    const { before, after } = interrupted();
    const kills = before.round.kills;
    expect(kills).toBeGreaterThan(0);
    startNew(after, 9);
    expect([after.xp.astro, after.progress.kills]).toEqual([kills, kills]);
  });
});

describe("saving", () => {
  const record = (checkpoint: unknown) => parseSave(JSON.stringify({ version: 2, checkpoint }));
  it("writes the round and reads it back", () => {
    const data = new Map<string, string>();
    const store = { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) };
    const g = clearedFive();
    const save: SaveData = { ...parseSave(null), checkpoint: g.checkpoint };
    writeSave(store, save);
    expect(loadSave(store).checkpoint).toEqual(g.checkpoint);
  });
  it("drops a round that cannot be trusted", () => {
    const good = clearedFive().checkpoint!;
    expect(record(good).checkpoint).toEqual(good);
    for (const bad of [
      null, 7, {}, { ...good, hero: "robot" }, { ...good, stage: 11 }, { ...good, stage: 1.5 }, { ...good, time: -1 },
      { ...good, weapons: [] }, { ...good, weapons: [{ id: "bazooka", step: 1 }] }, { ...good, weapons: [{ id: "shot", step: 99 }] },
      { ...good, player: { ...good.player, health: 0 } }, { ...good, player: { ...good.player, speed: "fast" } },
      { ...good, powers: ["wind"] }, { ...good, upgradeSteps: { heart: -2 } },
      { ...good, monsters: [{ kind: "dragon" }] }, { ...good, offered: ["cheat"] }, { ...good, rng: null },
    ]) expect(record(bad).checkpoint).toBeNull();
    expect(parseSave('{"version":2}').checkpoint).toBeNull();
  });
});

describe("the title with a saved round", () => {
  const middle = (r: { x: number; y: number; w: number; h: number }) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });
  it.each([viewFor(360, 640, 1), viewFor(360, 560, 1), viewFor(800, 360, 1)])("has two buttons and starts nothing by accident (%o)", (view) => {
    const { resume, fresh } = continueButtons(view);
    for (const r of [resume, fresh]) {
      expect(r.x).toBeGreaterThanOrEqual(0);
      expect(r.x + r.w).toBeLessThanOrEqual(view.width);
      expect(r.y + r.h).toBeLessThanOrEqual(view.height - 33);
    }
    expect(contains(resume, middle(fresh))).toBe(false);
    expect(commandForTap("title", middle(resume), view, 1)).toBe("start");
    expect(commandForTap("title", middle(fresh), view, 1)).toBe("new");
    expect(commandForTap("title", { x: 5, y: view.height / 2 }, view, 1)).toBeNull();
    expect(commandForTap("title", middle(heroRects(view)[1]!), view, 1)).toEqual({ hero: 1 });
    expect(commandForTap("title", { x: 5, y: view.height / 2 }, view, 0)).toBe("start");
  });
  it("has a key for a new round", () => {
    expect(commandForKey("title", "r")).toBe("new");
  });
});
