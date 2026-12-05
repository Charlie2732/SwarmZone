export const WEAPON_IDS = ["shot", "rocket", "laser", "lightning", "saw", "mine", "flame", "drone"] as const;

export type WeaponId = (typeof WEAPON_IDS)[number];

export interface Weapon {
  id: WeaponId;
  step: number;
  /** Seconds until it acts again. */
  timer: number;
}

export type WeaponColour = "gold" | "coral" | "teal" | "violet" | "pink" | "blue" | "green";

export interface WeaponInfo {
  name: string;
  text: string;
  /** Shown when an owned weapon is offered again. */
  stepText: string;
  colour: WeaponColour;
}

export const ARMS: Record<WeaponId, WeaponInfo> = {
  shot: { name: "SKOTT", text: "Skjuter närmaste monster", stepText: "Mer skada", colour: "gold" },
  rocket: { name: "RAKET", text: "Söker mål och exploderar", stepText: "Större smäll, mer skada", colour: "coral" },
  laser: { name: "LASER", text: "Rakt igenom en hel linje", stepText: "Bredare stråle, mer skada", colour: "pink" },
  lightning: { name: "BLIXT", text: "Hoppar mellan monster", stepText: "Ett hopp till, mer skada", colour: "blue" },
  saw: { name: "SÅGKLINGA", text: "Flyger ut och vänder", stepText: "Mer skada, fler klingor", colour: "teal" },
  mine: { name: "MINOR", text: "Bomber du lämnar efter dig", stepText: "Större smäll, tätare", colour: "green" },
  flame: { name: "ELDKASTARE", text: "Sprutar eld dit du går", stepText: "Längre låga, mer skada", colour: "coral" },
  drone: { name: "DRÖNARE", text: "Liten robot som skjuter åt dig", stepText: "Mer skada", colour: "teal" },
};

export const MAX_WEAPONS = 4;
export const MAX_WEAPON_STEP = 5;
