import { describe, expect, it } from "vitest";
import { AWARD_IDS, AWARDS, noProgress } from "../../src/game/awards";
import type { GameEvent } from "../../src/game/events";
import { xpToReach } from "../../src/game/mastery";
import { advance, createGame, openAwards, start, toTitle } from "../../src/game/screens";
import { detonate } from "../../src/game/stageBomb";
import { commandForKey } from "../../src/input/movement";
import { awardsButton, commandForTap, contains, fullscreenButton, guideButton, guideButtons, viewFor } from "../../src/render/layout";
import { parseSave } from "../../src/storage/save";
import { addMonster, DT, quietRound, STILL, VIEW } from "../helpers";

type Game = ReturnType<typeof createGame>;
const wait = (g: Game, s: number) => advance(g, STILL, VIEW, s);
const given = (events: GameEvent[]) => events.flatMap((e) => (e.type === "award" ? [e.id] : []));
function playing(hero: "astro" | "nova" = "astro"): Game {
  const g = createGame(0, hero);
  start(g, 1);
  g.round.spawnTimer = 1e9;
  g.round.nextBossAt = Infinity;
  return g;
}

describe("awards", () => {
  it("are eight, with short texts", () => {
    expect(AWARD_IDS).toHaveLength(8);
    for (const id of AWARD_IDS) {
      expect(AWARDS[id].name.length).toBeLessThanOrEqual(16);
      expect(AWARDS[id].text.length).toBeLessThanOrEqual(38);
    }
  });
  it("is given once for the first boss", () => {
    const g = playing();
    g.round.bossKills = 1;
    expect(given(wait(g, DT))).toEqual(["first"]);
    expect(given(wait(g, DT))).toEqual([]);
    expect(g.progress.awards).toEqual(["first"]);
  });
  it("counts monsters over several rounds, once each", () => {
    const g = playing();
    g.round.kills = 300;
    g.round.player.health = 0;
    wait(g, DT);
    expect(g.progress.kills).toBe(300);
    wait(g, 1);
    start(g, 2);
    g.round.kills = 199;
    expect(given(wait(g, DT))).not.toContain("slayer");
    g.round.kills = 200;
    expect(given(wait(g, DT))).toContain("slayer");
  });
  it("is given for cleared stages, and for stage three with both figures", () => {
    const g = playing();
    g.round.stage = 6;
    g.round.stageCleared = true;
    expect(given(wait(g, DT))).toContain("half");
    expect(g.progress.awards).not.toContain("duo");
    g.hero = "nova";
    const h = createGame(0, "nova", undefined, g.progress);
    start(h, 1);
    h.round.stage = 4;
    h.round.stageCleared = true;
    expect(given(wait(h, DT))).toContain("duo");
  });
  it("is given for a power, ten minutes, level five and bombed monsters", () => {
    const g = playing();
    g.round.powers = ["ice"];
    g.round.time = 600;
    g.round.bombKills = 20;
    g.xp.nova = xpToReach(5);
    expect(given(wait(g, DT)).sort()).toEqual(["bomber", "ice", "survivor", "veteran"]);
  });
  it("counts what a stage bomb blows up", () => {
    const r = quietRound();
    for (let i = 0; i < 5; i++) addMonster(r, "blob", 30 + i, 0);
    detonate(r, []);
    expect(r.bombKills).toBe(5);
  });
  it("is saved and checked on the way back", () => {
    expect(parseSave('{"version":2}').progress).toEqual(noProgress());
    const text = '{"version":2,"progress":{"awards":["first","first","nonsense"],"kills":7,"bombKills":-1,"cleared3":["nova","vex"],"vex":"yes"}}';
    expect(parseSave(text).progress).toEqual({ ...noProgress(), awards: ["first"], kills: 7, cleared3: ["nova"] });
  });
});

describe("awards screen", () => {
  it("opens from the title and leads back", () => {
    const g = createGame(0);
    openAwards(g);
    expect(g.screen).toBe("awards");
    wait(g, 0.6);
    toTitle(g);
    expect(g.screen).toBe("title");
  });
  it.each([viewFor(360, 640, 1), viewFor(360, 560, 1), viewFor(800, 360, 1)])("has a button that fits (%o)", (view) => {
    const middle = { x: awardsButton.x + awardsButton.w / 2, y: awardsButton.y + awardsButton.h / 2 };
    expect(commandForTap("title", middle, view, 0)).toBe("awards");
    expect(contains(guideButton, middle)).toBe(false);
    expect(awardsButton.x + awardsButton.w).toBeLessThanOrEqual(fullscreenButton(view, true).x);
    const { back } = guideButtons(view);
    expect(commandForTap("awards", { x: back.x + 5, y: back.y + 5 }, view, 0)).toBe("title");
  });
  it("has keys", () => {
    expect(commandForKey("title", "u")).toBe("awards");
    expect(commandForKey("awards", "escape")).toBe("title");
  });
});
