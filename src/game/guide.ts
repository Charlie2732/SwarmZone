/** What the guide says. Lines are short enough for a narrow phone. */
import { ARMS, WEAPON_IDS } from "./arms";
import { BOSS, CRYSTALS, MASTERY, STAGES, VEX } from "./tuning";

export interface GuidePage {
  title: string;
  lines: readonly string[];
}

export const GUIDE: readonly GuidePage[] = [
  {
    title: "SÅ SPELAR DU",
    lines: [
      "Mobil: dra med tummen",
      "Dator: piltangenter eller WASD",
      "",
      "Du skjuter automatiskt.",
      "Du behöver bara styra!",
      "",
      "Rör monstren dig tappar du liv.",
      "Röda stapeln högst upp är ditt liv.",
      "",
      "Paus: knappen uppe till höger (P)",
    ],
  },
  {
    title: "SKÄRM OCH LJUD",
    lines: [
      "Knapparna uppe på menyn:",
      "HELSKÄRM: spelet fyller skärmen (F)",
      "MUSIK: av eller på (N)",
      "LJUD: av eller på (M)",
      "",
      "De finns också när du pausar.",
      "Esc går ur helskärm på datorn.",
      "",
      "iPhone har ingen helskärmsknapp.",
      "Lägg spelet på hemskärmen i stället!",
    ],
  },
  {
    title: "SOM APP PÅ MOBILEN",
    lines: [
      "Få en egen ikon, utan adressfält.",
      "",
      "IPHONE (Safari):",
      "1. Tryck på Dela-knappen",
      "2. Lägg till på hemskärmen",
      "",
      "ANDROID (Chrome):",
      "1. Tryck på de tre prickarna",
      "2. Installera app, eller",
      "Lägg till på startskärmen",
    ],
  },
  {
    title: "KRISTALLER OCH VAPEN",
    lines: [
      "Döda monster tappar kristaller.",
      "Spring över dem för att samla.",
      `De försvinner efter ${CRYSTALS.lifetime} sekunder.`,
      "",
      "När blå stapeln är full",
      "går du upp i nivå.",
      "Då väljer du ett av tre kort:",
      "nytt vapen eller uppgradering.",
      "",
      "Du kan ha högst fyra vapen.",
    ],
  },
  {
    title: "VAPNEN",
    lines: WEAPON_IDS.map((id) => `${ARMS[id].name}: ${ARMS[id].text}`),
  },
  {
    title: "BANOR OCH BOSSAR",
    lines: [
      `Spelet har ${STAGES.count} banor.`,
      `Efter ${BOSS.after} sekunder kommer bossen.`,
      "Besegra den för att klara banan.",
      "Varje bana är svårare än den förra.",
      "Gult utropstecken: bossen anfaller!",
      "",
      "Ett hjärta kommer en gång per bana,",
      "och läker halva livet.",
      "En pil visar vägen till det.",
      "En bomb spränger alla nära dig!",
    ],
  },
  {
    title: "BOSSKRAFTER",
    lines: [
      "Vissa bossar ger dig sin kraft:",
      "",
      "Bana 3: ISVAPEN fryser monster",
      "Bana 6: MARKSLAG slår undan allt",
      "Bana 8: ELDVAPEN sätter eld",
      "",
      "En kraft i taget är igång.",
      "Byt med BYT-knappen (E).",
      "",
      "Vissa bossar har en svaghet. Hitta den!",
    ],
  },
  {
    title: "DUTCH OCH RIPLEY",
    lines: [
      "Dutch tål mer. Ripley är snabbare.",
      "Figuren du spelar får erfarenhet",
      "och går upp till nivå 10.",
      "",
      `Nivå 2: +${MASTERY.health} liv`,
      "Nivå 3: ny dräktfärg",
      "Nivå 5: gratis kort i början",
      `Nivå 7: +${MASTERY.speed * 100} % fart`,
      "Nivå 10: Dutch blir odödlig en stund,",
      "Ripley rusar med blixtar",
    ],
  },
  {
    title: "VEX OCH UTMÄRKELSER",
    lines: [
      `Klara alla ${VEX.unlockStage} banor så får du VEX.`,
      "VEX är stark och snabb, och börjar",
      "med ögonstrålar och blixt.",
      `Var ${VEX.healEvery}:e dödat monster ger liv.`,
      "Nivå 10: ett vrål slår undan monstren.",
      "",
      "UTMÄRKELSER: knappen på menyn (U).",
      "Åtta mål, en stjärna för varje.",
    ],
  },
];
