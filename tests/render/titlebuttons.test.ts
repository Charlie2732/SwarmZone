import { describe, expect, it } from "vitest";
import { commandForTap, musicButton, soundButton, viewFor } from "../../src/render/layout";

const middle = (r: { x: number; y: number; w: number; h: number }) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });

describe("buttons on the title screen", () => {
  it.each([viewFor(360, 640, 1), viewFor(360, 560, 1), viewFor(800, 360, 1)])("sit in the top right corner, clear of the name (%o)", (view) => {
    const [sound, music] = [soundButton(view, true), musicButton(view, true)];
    expect(sound.x + sound.w).toBeGreaterThanOrEqual(view.width - 12);
    expect(sound.y).toBeLessThanOrEqual(12);
    expect(music.x + music.w).toBeLessThan(sound.x);
    expect(commandForTap("title", middle(sound), view, 0)).toBe("mute");
    expect(commandForTap("title", middle(music), view, 0)).toBe("music");
  });
  it("stay under the top bar during play", () => {
    const view = viewFor(360, 640, 1);
    expect(soundButton(view).y).toBeGreaterThan(48);
    expect(commandForTap("play", middle(soundButton(view)), view, 0)).toBe("mute");
  });
});
