import type { PropName } from "./props";

/** The world of one stage. Dark enough for figures to stand out. */
export interface Theme {
  name: string;
  sky: string;
  nebula: [string, string, string];
  star: string;
  /** Null in open space, otherwise the colour of the planet's surface. */
  ground: string | null;
  /** Lines in the surface: cracks, glowing seams or a street grid. */
  lines: { kind: "cracks" | "grid"; colour: string } | null;
  props: PropName[];
}

export const THEMES: Theme[] = [
  { name: "DJUP RYMD", sky: "#0b0820", nebula: ["#4b2a9c", "#1f4fa8", "#7a2a86"], star: "#cfe4ff", ground: null, lines: null, props: [] },
  { name: "ASTEROIDFÄLTET", sky: "#120b10", nebula: ["#7a4a2c", "#4a2c5c", "#8a5a1f"], star: "#ffe6c2", ground: null, lines: null, props: ["asteroid", "boulder"] },
  { name: "ISPLANETEN", sky: "#10283f", nebula: ["#2f6f9c", "#4a8fb0", "#1f4a7a"], star: "#e8fbff", ground: "#14324a", lines: { kind: "cracks", colour: "#4f8fb5" }, props: ["icespike", "snowdrift"] },
  { name: "ÖKENPLANETEN", sky: "#3a1d14", nebula: ["#8a4a20", "#6a2c18", "#9a6a2a"], star: "#ffd9a0", ground: "#43241a", lines: null, props: ["cactus", "bones", "boulder"] },
  { name: "DJUNGELPLANETEN", sky: "#0b2418", nebula: ["#1c6a3a", "#125a4a", "#3a5a1c"], star: "#c8ffb0", ground: "#0f2a1c", lines: null, props: ["fern", "blossom", "boulder"] },
  { name: "MÅNEN", sky: "#26252f", nebula: ["#55546a", "#3a4258", "#4a3f55"], star: "#ffffff", ground: "#2b2a36", lines: null, props: ["crater", "boulder"] },
  { name: "SVAMPSKOGEN", sky: "#1d0f33", nebula: ["#5a2a8a", "#8a2a6a", "#2a3a8a"], star: "#e0c8ff", ground: "#21123a", lines: null, props: ["mushroom", "fern"] },
  { name: "LAVAPLANETEN", sky: "#1c0807", nebula: ["#8a1f12", "#5a120a", "#a8480f"], star: "#ffb870", ground: "#220c0a", lines: { kind: "cracks", colour: "#e0561c" }, props: ["lavapool", "vent"] },
  { name: "NEONSTADEN", sky: "#0b0624", nebula: ["#3a1a8a", "#8a1a7a", "#0f5a8a"], star: "#9affff", ground: "#0e0828", lines: { kind: "grid", colour: "#7a3ad0" }, props: ["tower", "hatch"] },
  { name: "SVÄRMENS NÄSTE", sky: "#1a0612", nebula: ["#7a1238", "#4d0f5a", "#8a2a1c"], star: "#ffb0c0", ground: "#200a17", lines: { kind: "cracks", colour: "#8a2a58" }, props: ["pods", "bones", "tentacle"] },
];

export const themeFor = (stage: number): Theme => THEMES[Math.min(Math.max(stage, 1), THEMES.length) - 1]!;

/** Which animation frame to show. The offset keeps a swarm from moving in step. */
export const frameAt = (time: number, count: number, perSecond: number, offset = 0): number => Math.floor(time * perSecond + offset) % count;
