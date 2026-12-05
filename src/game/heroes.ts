/** The figures to play as. They differ in looks only. */
export const HEROES = ["astro", "nova"] as const;

export type Hero = (typeof HEROES)[number];

export const HERO_NAMES: Record<Hero, string> = { astro: "ASTRO", nova: "NOVA" };
