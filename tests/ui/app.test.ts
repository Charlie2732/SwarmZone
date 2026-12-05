import { describe, expect, it } from "vitest";
import { GUIDE } from "../../src/game/guide";
import { fullscreen } from "../../src/ui/fullscreen";
import page from "../../index.html?raw";
import manifest from "../../public/manifest.webmanifest?raw";

describe("on the home screen", () => {
  it("opens without the browser's bars, from any folder, with icons", () => {
    const app = JSON.parse(manifest);
    expect([app.name, app.display, app.start_url, app.scope]).toEqual(["SwarmZone", "fullscreen", "./", "./"]);
    expect(app.icons.map((i: { sizes: string }) => i.sizes)).toEqual(["192x192", "512x512"]);
    for (const icon of app.icons) expect(icon.src.startsWith("/")).toBe(false);
  });
  it("is announced by the page, for iPhone too", () => {
    for (const needed of ["manifest.webmanifest", "apple-touch-icon", "apple-mobile-web-app-capable"]) expect(page).toContain(needed);
  });
  it("needs no full screen button", () => {
    expect(fullscreen({ documentElement: { requestFullscreen: () => {} } }, true).state()).toBeNull();
  });
});

describe("the guide", () => {
  const all = GUIDE.flatMap((p) => [p.title, ...p.lines]).join(" ");
  it("explains the buttons and how to add the game to the home screen", () => {
    for (const word of ["HELSKÄRM", "MUSIK", "LJUD", "(F)", "(N)", "(M)", "iPhone", "Safari", "Android", "hemskärmen", "startskärmen"]) expect(all.toLowerCase()).toContain(word.toLowerCase());
  });
});
