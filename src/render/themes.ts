/** The colours of space in one stage. Dark enough for figures to stand out. */
export interface Theme {
  sky: string;
  nebula: [string, string, string];
  star: string;
}

export const THEMES: Theme[] = [
  { sky: "#0b0820", nebula: ["#4b2a9c", "#1f4fa8", "#7a2a86"], star: "#cfe4ff" },
  { sky: "#12071f", nebula: ["#a3247e", "#4a2298", "#1d6f9a"], star: "#ffd6f4" },
  { sky: "#04131c", nebula: ["#0f7f86", "#1b4c9a", "#2a8f6a"], star: "#c8fff2" },
  { sky: "#170a14", nebula: ["#a34a1f", "#8c1f5c", "#5a2488"], star: "#ffe6c2" },
  { sky: "#0a0a24", nebula: ["#2a38b8", "#8426a8", "#127f9e"], star: "#dcd6ff" },
  { sky: "#06170f", nebula: ["#1c8a4a", "#12687a", "#4a5a1c"], star: "#d8ffd8" },
  { sky: "#14131f", nebula: ["#55508a", "#2f5a80", "#7a4a74"], star: "#ffffff" },
  { sky: "#1c060d", nebula: ["#a81f35", "#6b1658", "#8a4016"], star: "#ffd2d2" },
  { sky: "#100420", nebula: ["#7a1fb8", "#c02a78", "#2a22a0"], star: "#f0d0ff" },
  { sky: "#0a0206", nebula: ["#b3123c", "#4d0f8a", "#c25a12"], star: "#ffe9a8" },
];

export const themeFor = (stage: number): Theme => THEMES[Math.min(Math.max(stage, 1), THEMES.length) - 1]!;

/** Which animation frame to show. The offset keeps a swarm from moving in step. */
export const frameAt = (time: number, count: number, perSecond: number, offset = 0): number => Math.floor(time * perSecond + offset) % count;
